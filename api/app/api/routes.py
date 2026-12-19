import hashlib
import json
import os
import secrets
import uuid
from datetime import UTC, datetime, timedelta
from io import BytesIO
from threading import Lock
from time import monotonic

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError
from fastapi import APIRouter, Depends, FastAPI, File, Header, HTTPException, Request, Response, UploadFile
from fastapi.exceptions import RequestValidationError
from fastapi.openapi.utils import get_openapi
from fastapi.responses import StreamingResponse
from openpyxl import Workbook
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.domain.models import (
    ErrorResponse,
    ImportRecord,
    Inputs,
    Plan,
    PreviewRequest,
    PreviewResponse,
    Result,
    SessionResponse,
    Summary,
)
from app.domain.planner import RULES_VERSION, ZONE, apply_changes, calculate
from app.infrastructure.db import SessionLocal
from app.infrastructure.entities import (
    AuditEvent,
    Dataset,
    Idempotency,
    PlanEntity,
    PreviewEntity,
    SessionEntity,
    User,
)
from app.services.importer import ImportFailure, parse_workbook

COOKIE = "bionix_session"
PASSWORDS = PasswordHasher()
router = APIRouter(
    prefix="/api/v1",
    responses={
        status: {"model": ErrorResponse}
        for status in (400, 401, 403, 404, 409, 410, 413, 415, 422, 429, 500, 503)
    },
)


def local_time(value: datetime) -> datetime:
    """SQLite теряет зону при чтении сохранённых в UTC меток."""
    return (value if value.tzinfo else value.replace(tzinfo=UTC)).astimezone(ZONE)


def utcnow() -> datetime:
    return datetime.now(UTC)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def problem(request: Request, status: int, code: str, message: str, issues=None, current_version=None):
    raise HTTPException(
        status_code=status,
        detail={
            "error": {
                "code": code,
                "message": message,
                "request_id": request.state.request_id,
                "current_version": current_version,
                "issues": issues or [],
            }
        },
    )


def idempotent(db: Session, user: User, route: str, key: str, digest: str, response: Response):
    try:
        if uuid.UUID(key).version != 4:
            raise ValueError
    except ValueError:
        raise HTTPException(
            400,
            detail={
                "error": {
                    "code": "BAD_REQUEST",
                    "message": "Нужен UUID v4",
                    "request_id": "",
                    "current_version": None,
                    "issues": [],
                }
            },
        ) from None
    existing = db.scalar(
        select(Idempotency).where(
            Idempotency.user_id == user.id, Idempotency.route == route, Idempotency.key == key
        )
    )
    if existing:
        if existing.created_at.replace(tzinfo=UTC) + timedelta(hours=24) < utcnow():
            db.delete(existing)
            db.commit()
            return None
        if existing.digest != digest:
            raise HTTPException(
                409,
                detail={
                    "error": {
                        "code": "IDEMPOTENCY_CONFLICT",
                        "message": "Ключ уже использован для другого запроса",
                        "request_id": "",
                        "current_version": None,
                        "issues": [],
                    }
                },
            )
        response.status_code = existing.status
        response.headers["X-Idempotency-Replayed"] = "true"
        return json.loads(existing.response)
    return None


def store_idempotency(db: Session, user: User, route: str, key: str, digest: str, status: int, body: dict):
    db.add(
        Idempotency(
            user_id=user.id,
            route=route,
            key=key,
            digest=digest,
            status=status,
            response=json.dumps(body, ensure_ascii=False, default=str),
            created_at=utcnow(),
        )
    )
    db.flush()


def current_user(request: Request, db: Session = Depends(get_db)) -> User:
    raw = request.cookies.get(COOKIE)
    if not raw:
        problem(request, 401, "UNAUTHENTICATED", "Требуется вход")
    session = db.get(SessionEntity, hashlib.sha256(raw.encode()).hexdigest())
    if not session or session.revoked or session.expires_at.replace(tzinfo=UTC) < utcnow():
        problem(request, 401, "UNAUTHENTICATED", "Сессия истекла")
    user = db.get(User, session.user_id)
    if not user or not user.active:
        problem(request, 401, "UNAUTHENTICATED", "Учётная запись отключена")
    request.state.session = session
    return user


def require_role(role: str):
    def dependency(request: Request, user: User = Depends(current_user)):
        if role == "planner" and user.role not in {"planner", "admin"}:
            problem(request, 403, "FORBIDDEN", "Недостаточно прав")
        return user

    return dependency


def check_post(request: Request, db: Session, user: User):
    origin = request.headers.get("origin")
    expected = os.getenv("APP_ORIGIN", "http://127.0.0.1:5173")
    if origin != expected:
        problem(request, 403, "CSRF_INVALID", "Origin не разрешён")
    if request.url.path != "/api/v1/auth/login":
        session = request.state.session
        token = request.headers.get("x-csrf-token", "")
        if not secrets.compare_digest(hashlib.sha256(token.encode()).hexdigest(), session.csrf_hash):
            problem(request, 403, "CSRF_INVALID", "CSRF token не совпадает")


def audit(db: Session, request: Request, user: User, action: str, resource: str):
    db.add(
        AuditEvent(
            user_id=user.id,
            action=action,
            resource_id=resource,
            request_id=request.state.request_id,
            created_at=utcnow(),
        )
    )


class LoginRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    login: str = Field(min_length=1, max_length=120)
    password: str = Field(min_length=1, max_length=1024)


class SaveRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    preview_id: str = Field(min_length=1, max_length=80)
    base_version: int = Field(ge=0)
    note: str = Field(max_length=1000)


LOGIN_WINDOW = 60
LOGIN_ATTEMPTS = 8
_login_guard = Lock()
_attempts: dict[tuple[str, str], list[float]] = {}


def reserve_attempt(request: Request, login: str):
    """Локальный прототип с одним процессом. Учитываем и параллельные
    проверки пароля, очищаем истёкшие записи и не доверяем X-Forwarded-For."""
    key = (request.client.host if request.client else "", login.casefold())
    with _login_guard:
        now = monotonic()
        for k, values in list(_attempts.items()):
            if values[-1] <= now - LOGIN_WINDOW:
                del _attempts[k]
        current = [t for t in _attempts.get(key, []) if t > now - LOGIN_WINDOW]
        if len(current) >= LOGIN_ATTEMPTS or len(_attempts) >= 4096:
            problem(request, 429, "RATE_LIMITED", "Слишком много попыток входа")
        _attempts[key] = [*current, now]
    return key


@router.post("/auth/login", operation_id="login", response_model=SessionResponse)
def login(payload: LoginRequest, request: Request, response: Response, db: Session = Depends(get_db)):
    if request.headers.get("origin") != os.getenv("APP_ORIGIN", "http://127.0.0.1:5173"):
        problem(request, 403, "CSRF_INVALID", "Origin не разрешён")
    key = reserve_attempt(request, payload.login)
    user = db.scalar(select(User).where(User.login == payload.login))
    try:
        valid = bool(user and user.active and PASSWORDS.verify(user.password_hash, payload.password))
    except (VerificationError, InvalidHashError):
        valid = False
    if not valid:
        problem(request, 401, "UNAUTHENTICATED", "Неверный логин или пароль")
    with _login_guard:
        _attempts.pop(key, None)
    old = request.cookies.get(COOKIE)
    if old:
        db.execute(
            update(SessionEntity)
            .where(SessionEntity.id_hash == hashlib.sha256(old.encode()).hexdigest())
            .values(revoked=1)
        )
    raw, csrf = secrets.token_urlsafe(36), secrets.token_urlsafe(32)
    db.add(
        SessionEntity(
            id_hash=hashlib.sha256(raw.encode()).hexdigest(),
            user_id=user.id,
            csrf_hash=hashlib.sha256(csrf.encode()).hexdigest(),
            csrf_token=csrf,
            expires_at=utcnow() + timedelta(hours=int(os.getenv("SESSION_TTL_HOURS", "12"))),
            revoked=0,
        )
    )
    db.commit()
    response.set_cookie(
        COOKIE,
        raw,
        httponly=True,
        secure=os.getenv("COOKIE_SECURE", "false").lower() == "true",
        samesite="lax",
        path="/",
        max_age=int(os.getenv("SESSION_TTL_HOURS", "12")) * 3600,
    )
    return {"user": {"id": user.id, "login": user.login, "role": user.role}, "csrf_token": csrf}


@router.get("/auth/me", operation_id="getSession", response_model=SessionResponse)
def me(user: User = Depends(current_user), request: Request = None, db: Session = Depends(get_db)):
    return {
        "user": {"id": user.id, "login": user.login, "role": user.role},
        "csrf_token": request.state.session.csrf_token,
    }


@router.post("/auth/logout", operation_id="logout", status_code=204)
def logout(
    request: Request, response: Response, db: Session = Depends(get_db), user: User = Depends(current_user)
):
    check_post(request, db, user)
    request.state.session.revoked = 1
    db.commit()
    response.delete_cookie(COOKIE, path="/")


class Imported(BaseModel):
    dataset: ImportRecord
    inputs: Inputs


class ImportList(BaseModel):
    items: list[ImportRecord]


class PlanList(BaseModel):
    items: list[Summary]


@router.get("/imports", operation_id="listImports", response_model=ImportList)
def list_imports(db: Session = Depends(get_db), user: User = Depends(current_user)):
    records = db.scalars(select(Dataset).order_by(Dataset.created_at.desc())).all()
    return {"items": [import_record(item) for item in records]}


def import_record(dataset: Dataset):
    inputs = Inputs.model_validate_json(dataset.inputs)
    return {
        "dataset_id": dataset.id,
        "filename": dataset.filename,
        "created_at": local_time(dataset.created_at),
        "latest_version": dataset.latest_version,
        "counts": {"skus": len(inputs.skus), "orders": len(inputs.orders), "teams": len(inputs.teams)},
        "warnings": json.loads(dataset.warnings),
    }


@router.post("/imports", operation_id="createImport", status_code=201, response_model=ImportRecord)
async def create_import(
    request: Request,
    response: Response,
    file: UploadFile = File(...),
    idempotency_key: str = Header(alias="Idempotency-Key"),
    db: Session = Depends(get_db),
    user: User = Depends(require_role("planner")),
):
    check_post(request, db, user)
    if file.content_type != "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
        problem(request, 415, "UNSUPPORTED_FILE", "Требуется XLSX")
    content = await file.read(10 * 1024 * 1024 + 1)
    try:
        inputs, digest = parse_workbook(content)
    except ImportFailure as error:
        problem(request, error.status, error.code, "Проверьте исходную книгу", error.issues)
    cached = idempotent(db, user, "imports", idempotency_key, digest, response)
    if cached:
        return cached
    dataset = Dataset(
        id=str(uuid.uuid4()),
        filename=os.path.basename(file.filename or "upload.xlsx")[:255],
        sha256=digest,
        created_at=utcnow(),
        latest_version=0,
        inputs=inputs.model_dump_json(),
        warnings="[]",
    )
    db.add(dataset)
    db.flush()
    body = import_record(dataset)
    store_idempotency(db, user, "imports", idempotency_key, digest, 201, body)
    audit(db, request, user, "import.created", dataset.id)
    db.commit()
    return body


@router.get("/imports/{dataset_id}", operation_id="getImport", response_model=Imported)
def get_import(
    dataset_id: str, request: Request, db: Session = Depends(get_db), user: User = Depends(current_user)
):
    dataset = db.get(Dataset, dataset_id)
    if not dataset:
        problem(request, 404, "NOT_FOUND", "Набор не найден")
    return {"dataset": import_record(dataset), "inputs": Inputs.model_validate_json(dataset.inputs)}


@router.post("/plans/preview", operation_id="createPreview", response_model=PreviewResponse)
def create_preview(
    payload: PreviewRequest,
    request: Request,
    db: Session = Depends(get_db),
    user: User = Depends(require_role("planner")),
):
    check_post(request, db, user)
    dataset = db.get(Dataset, payload.dataset_id)
    if not dataset:
        problem(request, 404, "NOT_FOUND", "Набор не найден")
    current_version = dataset.latest_version
    if current_version != payload.base_version:
        problem(request, 409, "VERSION_CONFLICT", "Версия набора изменилась", current_version=current_version)
    base = dataset
    previous = None
    if current_version:
        base = db.scalar(
            select(PlanEntity).where(
                PlanEntity.dataset_id == dataset.id, PlanEntity.version == current_version
            )
        )
        previous = Result.model_validate_json(base.result)
    try:
        original = Inputs.model_validate_json(base.inputs)
        inputs = apply_changes(
            original,
            [change.model_dump(mode="json") for change in payload.changes],
        )
        if previous:
            previous_time = PreviewRequest.model_validate_json(base.request).as_of
            if payload.as_of < previous_time and any(j.start < previous_time for j in previous.jobs):
                raise ValueError("Время расчёта не может быть раньше сохранённой версии")
            fixed = {j.order_id for j in previous.jobs if j.start < payload.as_of}
            protected = {o.sku for o in original.orders if o.order_id in fixed}
            for o in inputs.orders:
                if o.order_id in fixed and not any(
                    x.order_id == o.order_id and x.sku == o.sku for x in original.orders
                ):
                    raise ValueError("Нельзя менять позицию начатого заказа")
            if [x for x in original.supplies if x.sku in protected] != [
                x for x in inputs.supplies if x.sku in protected
            ]:
                raise ValueError("Для начатого выпуска нельзя менять исходные нормы и остатки комплектующих")
        result = calculate(inputs, payload, previous)
    except ValueError as error:
        problem(
            request,
            422,
            "VALIDATION_ERROR",
            "Изменения не прошли проверку",
            [{"path": "/changes", "sheet": None, "row": None, "column": None, "message": str(error)}],
        )
    now = utcnow()
    preview = PreviewEntity(
        id=str(uuid.uuid4()),
        user_id=user.id,
        dataset_id=dataset.id,
        base_version=payload.base_version,
        request=payload.model_dump_json(),
        inputs=inputs.model_dump_json(),
        result=result.model_dump_json(),
        rules_version=RULES_VERSION,
        expires_at=now + timedelta(minutes=15),
    )
    db.add(preview)
    db.commit()
    return {
        "preview_id": preview.id,
        "expires_at": local_time(preview.expires_at),
        "dataset_id": dataset.id,
        "base_version": payload.base_version,
        "inputs": inputs,
        "result": result,
    }


@router.post("/plans", operation_id="savePlan", status_code=201, response_model=Plan)
def save_plan(
    payload: SaveRequest,
    request: Request,
    response: Response,
    idempotency_key: str = Header(alias="Idempotency-Key"),
    db: Session = Depends(get_db),
    user: User = Depends(require_role("planner")),
):
    check_post(request, db, user)
    payload_data = payload.model_dump(mode="json")
    digest = hashlib.sha256(json.dumps(payload_data, sort_keys=True).encode()).hexdigest()
    cached = idempotent(db, user, "plans", idempotency_key, digest, response)
    if cached:
        return cached
    preview = db.get(PreviewEntity, payload.preview_id)
    if not preview:
        problem(request, 404, "NOT_FOUND", "Предпросмотр не найден")
    if preview.user_id != user.id:
        problem(request, 403, "FORBIDDEN", "Предпросмотр принадлежит другому пользователю")
    if preview.expires_at.replace(tzinfo=UTC) <= utcnow():
        problem(request, 410, "PREVIEW_EXPIRED", "Предпросмотр истёк")
    if preview.base_version != payload.base_version:
        problem(request, 409, "VERSION_CONFLICT", "Базовая версия не совпадает")
    dataset = db.get(Dataset, preview.dataset_id)
    if dataset.latest_version != preview.base_version:
        problem(
            request,
            409,
            "VERSION_CONFLICT",
            "Версия набора изменилась",
            current_version=dataset.latest_version,
        )
    if preview.rules_version != RULES_VERSION:
        problem(request, 409, "RULES_CHANGED", "Версия правил изменилась")
    locked_dataset = db.scalar(select(Dataset).where(Dataset.id == dataset.id).with_for_update())
    updated = db.execute(
        update(Dataset)
        .where(Dataset.id == dataset.id, Dataset.latest_version == preview.base_version)
        .values(latest_version=preview.base_version + 1)
    )
    if updated.rowcount != 1:
        db.rollback()
        db.refresh(locked_dataset)
        problem(
            request,
            409,
            "VERSION_CONFLICT",
            "Версия набора изменилась",
            current_version=locked_dataset.latest_version,
        )
    version = preview.base_version + 1
    entity = PlanEntity(
        id=str(uuid.uuid4()),
        preview_id=preview.id,
        dataset_id=dataset.id,
        version=version,
        author=user.login,
        note=payload.note,
        created_at=utcnow(),
        request=preview.request,
        inputs=preview.inputs,
        result=preview.result,
        rules_version=preview.rules_version,
    )
    db.add(entity)
    db.flush()
    body = Plan.model_validate(
        {
            "plan_id": entity.id,
            "dataset_id": dataset.id,
            "version": version,
            "created_at": local_time(entity.created_at),
            "author": user.login,
            "note": payload.note,
            "request": json.loads(entity.request),
            "inputs": json.loads(entity.inputs),
            "result": json.loads(entity.result),
            "rules_version": entity.rules_version,
        }
    ).model_dump(mode="json")
    store_idempotency(db, user, "plans", idempotency_key, digest, 201, body)
    audit(db, request, user, "plan.saved", entity.id)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        problem(request, 409, "VERSION_CONFLICT", "Параллельное сохранение создало новую версию")
    return body


@router.get("/plans", operation_id="listPlans", response_model=PlanList)
def list_plans(dataset_id: str, db: Session = Depends(get_db), user: User = Depends(current_user)):
    records = db.scalars(
        select(PlanEntity).where(PlanEntity.dataset_id == dataset_id).order_by(PlanEntity.version.desc())
    ).all()
    return {"items": [summary(item) for item in records]}


def summary(entity: PlanEntity):
    return {
        "plan_id": entity.id,
        "dataset_id": entity.dataset_id,
        "version": entity.version,
        "created_at": local_time(entity.created_at),
        "author": entity.author,
        "note": entity.note,
    }


def get_plan_entity(plan_id: str, request: Request, db: Session):
    entity = db.get(PlanEntity, plan_id)
    if not entity:
        problem(request, 404, "NOT_FOUND", "Версия не найдена")
    return entity


def plan_dict(entity: PlanEntity):
    return Plan.model_validate(
        {
            **summary(entity),
            "request": json.loads(entity.request),
            "inputs": json.loads(entity.inputs),
            "result": json.loads(entity.result),
            "rules_version": entity.rules_version,
        }
    )


@router.get("/plans/{plan_id}", operation_id="getPlan", response_model=Plan)
def get_plan(
    plan_id: str, request: Request, db: Session = Depends(get_db), user: User = Depends(current_user)
):
    return plan_dict(get_plan_entity(plan_id, request, db))


@router.get(
    "/plans/{plan_id}/export",
    operation_id="exportPlan",
    response_class=StreamingResponse,
    responses={
        200: {
            "content": {
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": {
                    "schema": {"type": "string", "format": "binary"}
                }
            }
        }
    },
)
def export_plan(
    plan_id: str, request: Request, db: Session = Depends(get_db), user: User = Depends(current_user)
):
    plan = plan_dict(get_plan_entity(plan_id, request, db))
    workbook = Workbook()
    orders = workbook.active
    orders.title = "Заказы"
    orders.append(["Версия", plan.version])
    orders.append(
        [
            "Заказ",
            "SKU",
            "Клиент",
            "Заказано",
            "ГП",
            "Выпустить",
            "Паллеты",
            "Минуты",
            "Плёнка, кг",
            "Запланировано",
            "Не размещено",
            "Комментарий",
        ]
    )
    order_lookup = {item.order_id: item for item in plan.inputs.orders}
    need_lookup = {item.order_id: item for item in plan.result.needs}
    for order_id, need in need_lookup.items():
        source = order_lookup[order_id]
        orders.append(
            [
                order_id,
                source.sku,
                source.customer,
                source.qty,
                need.allocated_pcs,
                need.produce_pcs,
                need.pallets,
                need.runtime_min,
                need.film_kg,
                need.scheduled_pcs,
                need.unplanned_pcs,
                source.comment,
            ]
        )
    shifts = workbook.create_sheet("Смены")
    shifts.append(["Версия", plan.version])
    shifts.append(
        ["Дата", "Начало", "Окончание", "Участок", "Станок", "Операция", "Заказ", "Количество", "Комментарий"]
    )
    for job in plan.result.jobs:
        shifts.append(
            [
                job.start.date().isoformat(),
                job.start.isoformat(),
                job.end.isoformat(),
                job.area,
                job.machine_id,
                job.operation,
                job.order_id,
                job.qty,
                order_lookup[job.order_id].comment,
            ]
        )
    staff = workbook.create_sheet("Персонал")
    staff.append(["Версия", plan.version])
    staff.append(
        [
            "Участок",
            "Смена",
            "Начало",
            "Окончание",
            "Требуется м",
            "Требуется ж",
            "Свои м",
            "Свои ж",
            "Получили м",
            "Получили ж",
            "Отдали м",
            "Отдали ж",
            "Найм м",
            "Найм ж",
            "Не хватает м",
            "Не хватает ж",
        ]
    )
    for item in plan.result.staff:
        staff.append(
            [
                item.area,
                item.shift,
                item.start.isoformat(),
                item.end.isoformat(),
                item.required.men,
                item.required.women,
                item.own.men,
                item.own.women,
                item.incoming.men,
                item.incoming.women,
                item.outgoing.men,
                item.outgoing.women,
                item.hired.men,
                item.hired.women,
                item.missing.men,
                item.missing.women,
            ]
        )
    staff.append([])
    staff.append(["Переводы из участка", "Куда", "Начало", "Окончание", "Мужчины", "Женщины"])
    sources = {team.team_id: team.area for team in plan.inputs.teams}
    for transfer in plan.result.transfers:
        staff.append(
            [
                sources.get(transfer.from_team, transfer.from_team),
                transfer.to_area,
                transfer.start.isoformat(),
                transfer.end.isoformat(),
                transfer.people.men,
                transfer.people.women,
            ]
        )
    staff.append([])
    staff.append(["Заявка на наём", "Начало", "Окончание", "Часы", "Мужчины", "Женщины"])
    for hire in plan.result.hires:
        staff.append(
            [
                hire.area,
                hire.start.isoformat(),
                hire.end.isoformat(),
                hire.hours,
                hire.people.men,
                hire.people.women,
            ]
        )
    conflicts = workbook.create_sheet("Конфликты")
    conflicts.append(["Версия", plan.version])
    conflicts.append(
        ["Код", "Серьёзность", "Заказ", "Станок", "Участок", "Причина", "Дефицит", "Ед.", "Действие"]
    )
    for item in plan.result.conflicts:
        conflicts.append(
            [
                item.code,
                item.severity,
                item.order_id,
                item.machine_id,
                item.area,
                item.message,
                item.missing,
                item.unit,
                item.action,
            ]
        )
    for sheet in workbook.worksheets:
        sheet["C1"] = plan.result.status
        sheet["D1"] = plan.created_at.isoformat()
        sheet.freeze_panes = "A3"
        for row in sheet.iter_rows():
            for cell in row:
                if isinstance(cell.value, str) and cell.value.startswith(("=", "+", "-", "@")):
                    cell.data_type = "s"
    output = BytesIO()
    workbook.save(output)
    output.seek(0)
    return StreamingResponse(
        output,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="plan-v{plan.version}.xlsx"'},
    )


def create_app():
    application = FastAPI(title="BIONIX Planning API", version="1.0.0")

    def generate_openapi():
        if application.openapi_schema:
            return application.openapi_schema
        schema = get_openapi(title=application.title, version=application.version, routes=application.routes)
        schema.setdefault("components", {}).setdefault("securitySchemes", {})["sessionCookie"] = {
            "type": "apiKey",
            "in": "cookie",
            "name": COOKIE,
        }
        for path, methods in schema["paths"].items():
            for method, operation in methods.items():
                if path == "/api/v1/auth/login":
                    continue
                operation["security"] = [{"sessionCookie": []}]
                if method != "post":
                    continue
                operation.setdefault("parameters", []).append(
                    {"name": "X-CSRF-Token", "in": "header", "required": True, "schema": {"type": "string"}}
                )
        application.openapi_schema = schema
        return schema

    application.openapi = generate_openapi

    @application.middleware("http")
    async def request_context(request: Request, call_next):
        request_id = request.headers.get("x-request-id", str(uuid.uuid4()))[:80]
        request.state.request_id = request_id
        response = await call_next(request)
        response.headers["X-Request-ID"] = request_id
        response.headers["Cache-Control"] = "no-store"
        return response

    @application.exception_handler(HTTPException)
    async def http_error(request: Request, error: HTTPException):
        from fastapi.responses import JSONResponse

        detail = error.detail
        if isinstance(detail, dict) and "error" in detail:
            detail["error"]["request_id"] = getattr(request.state, "request_id", "")
            return JSONResponse(
                status_code=error.status_code,
                content=detail,
                headers={"Retry-After": str(LOGIN_WINDOW)} if error.status_code == 429 else None,
            )
        return JSONResponse(
            status_code=error.status_code,
            content={
                "error": {
                    "code": "BAD_REQUEST",
                    "message": str(detail),
                    "request_id": getattr(request.state, "request_id", ""),
                    "current_version": None,
                    "issues": [],
                }
            },
        )

    @application.exception_handler(RequestValidationError)
    async def validation_error(request: Request, error: RequestValidationError):
        from fastapi.responses import JSONResponse

        return JSONResponse(
            status_code=422,
            content={
                "error": {
                    "code": "VALIDATION_ERROR",
                    "message": "Некорректные данные запроса",
                    "request_id": request.state.request_id,
                    "current_version": None,
                    "issues": [
                        {
                            "path": "/" + "/".join(map(str, issue["loc"])),
                            "sheet": None,
                            "row": None,
                            "column": None,
                            "message": issue["msg"],
                        }
                        for issue in error.errors()
                    ],
                }
            },
        )

    @application.exception_handler(ImportFailure)
    async def import_error(request: Request, error: ImportFailure):
        from fastapi.responses import JSONResponse

        return JSONResponse(
            status_code=error.status,
            content={
                "error": {
                    "code": error.code,
                    "message": "Проверьте исходную книгу",
                    "request_id": request.state.request_id,
                    "current_version": None,
                    "issues": error.issues,
                }
            },
        )

    @application.exception_handler(IntegrityError)
    async def integrity_error(request: Request, error: IntegrityError):
        from fastapi.responses import JSONResponse

        return JSONResponse(
            status_code=409,
            content={
                "error": {
                    "code": "VERSION_CONFLICT",
                    "message": "Конфликт сохранения",
                    "request_id": request.state.request_id,
                    "current_version": None,
                    "issues": [],
                }
            },
        )

    @application.exception_handler(Exception)
    async def unhandled_error(request: Request, error: Exception):
        from fastapi.responses import JSONResponse

        return JSONResponse(
            status_code=500,
            content={
                "error": {
                    "code": "INTERNAL_ERROR",
                    "message": "Внутренняя ошибка сервера",
                    "request_id": getattr(request.state, "request_id", ""),
                    "current_version": None,
                    "issues": [],
                }
            },
        )

    application.include_router(router)
    return application


app = create_app()
