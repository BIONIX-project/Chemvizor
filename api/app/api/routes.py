import hashlib
import json
import os
import secrets
import uuid
from contextlib import asynccontextmanager
from datetime import UTC, datetime, timedelta
from io import BytesIO
from threading import BoundedSemaphore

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
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.concurrency import run_in_threadpool

from app.api.protection import LIMITS, WINDOW, Guard, Limiter, Policy
from app.domain.models import (
    RESOURCE_PATTERN,
    ErrorResponse,
    ImportRecord,
    Inputs,
    Plan,
    PreviewRequest,
    PreviewResponse,
    ResourceId,
    Result,
    SessionResponse,
    Summary,
)
from app.domain.planner import RULES_VERSION, ZONE, apply_changes, calculate
from app.infrastructure.db import ApiSession, async_engine
from app.infrastructure.entities import (
    AuditEvent,
    Dataset,
    Idempotency,
    PlanEntity,
    PreviewEntity,
    SecondFactor,
    SessionEntity,
    User,
)
from app.services.factors import consume
from app.services.importer import ImportFailure, MonthlyPlan, parse_upload
from app.services.practice import PracticeOrder, practice_plan

PASSWORDS = PasswordHasher()
DUMMY_HASH = PASSWORDS.hash(secrets.token_urlsafe(32))
HASH_SLOTS = BoundedSemaphore(4)
router = APIRouter(
    prefix="/api/v1",
    responses={
        status: {"model": ErrorResponse}
        for status in (400, 401, 403, 404, 409, 410, 413, 415, 422, 423, 429, 500, 503)
    },
)


def local_time(value: datetime) -> datetime:
    """SQLite теряет зону при чтении сохранённых в UTC меток."""
    return (value if value.tzinfo else value.replace(tzinfo=UTC)).astimezone(ZONE)


def utcnow() -> datetime:
    return datetime.now(UTC)


async def get_db():
    """Одна транзакционная сессия на запрос. Незавершённая запись откатывается при закрытии."""
    async with ApiSession() as db:
        yield db


@asynccontextmanager
async def lifespan(application: FastAPI):
    try:
        yield
    finally:
        await async_engine.dispose()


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


async def idempotent(db: AsyncSession, user: User, route: str, key: str, digest: str, response: Response):
    """Проверяем ключ до записи. Срок и конфликт содержимого проверяются в транзакции автора."""
    try:
        if uuid.UUID(key).version != 4 or str(uuid.UUID(key)) != key:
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
    # PostgreSQL сериализует записи одного автора до чтения ключа, даже если его ещё нет.
    await db.scalar(select(User.id).where(User.id == user.id).with_for_update())
    existing = await db.scalar(
        select(Idempotency).where(
            Idempotency.user_id == user.id, Idempotency.route == route, Idempotency.key == key
        )
    )
    if existing:
        if local_time(existing.created_at) + timedelta(hours=24) < utcnow():
            await db.delete(existing)
            await db.flush()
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


async def store_idempotency(
    db: AsyncSession, user: User, route: str, key: str, digest: str, status: int, body: dict
):
    """Результат и изменение данных фиксирует один commit вызывающего обработчика."""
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
    await db.flush()


async def current_user(request: Request, db: AsyncSession = Depends(get_db)) -> User:
    """Проверяем подпись, отзыв, срок и текущую роль на сервере для каждого обращения."""
    session_id = request.app.state.policy.session_id(request)
    if not session_id:
        problem(request, 401, "UNAUTHENTICATED", "Требуется вход")
    session = await db.get(SessionEntity, session_id)
    if not session or session.revoked or local_time(session.expires_at) <= utcnow():
        problem(request, 401, "UNAUTHENTICATED", "Сессия истекла")
    user = await db.get(User, session.user_id)
    if not user or not user.active or user.role not in {"viewer", "planner", "admin"}:
        await db.execute(
            update(SessionEntity).where(SessionEntity.user_id == session.user_id).values(revoked=1)
        )
        await db.commit()
        problem(request, 401, "UNAUTHENTICATED", "Учётная запись отключена")
    if (
        request.url.path
        not in {"/api/v1/auth/unlock", "/api/v1/auth/logout", "/api/v1/auth/status", "/api/v1/auth/lock"}
        and idle_left(request, session) <= 0
    ):
        problem(request, 423, "LOCKED", "Рабочее место заблокировано")
    request.state.session = session
    return user


def idle_left(request: Request, session: SessionEntity) -> float:
    """Фоновые чтения не продлевают доступ. Пустая отметка означает явную блокировку."""
    if not session.last_active:
        return 0
    return max(
        0, request.app.state.policy.idle - (utcnow() - local_time(session.last_active)).total_seconds()
    )


def require_role(role: str):
    def dependency(request: Request, user: User = Depends(current_user)):
        if role != "planner" or user.role not in {"planner", "admin"}:
            problem(request, 403, "FORBIDDEN", "Недостаточно прав")
        return user

    return dependency


def csrf_cookie(request: Request) -> str:
    """Сверяем вторую cookie с хешем, привязанным к текущей сессии в БД."""
    token = request.cookies.get(request.app.state.policy.csrf, "")
    if not token or not secrets.compare_digest(
        hashlib.sha256(token.encode()).hexdigest(), request.state.session.csrf_hash
    ):
        problem(request, 401, "UNAUTHENTICATED", "Войдите заново")
    return token


def check_post(request: Request, db: AsyncSession, user: User):
    """Origin проверен в Guard. Ограничение операций общее для всех сессий пользователя."""
    token = request.cookies.get(request.app.state.policy.csrf, "")
    headers = request.headers.getlist("x-csrf-token")
    if len(headers) != 1 or not token or not secrets.compare_digest(headers[0].encode(), token.encode()):
        problem(request, 403, "CSRF_INVALID", "Проверка CSRF не пройдена")
    csrf_cookie(request)
    path = request.scope["path"]
    if path in LIMITS and not request.app.state.limiter.allow(path, user.id, LIMITS[path]):
        problem(request, 429, "RATE_LIMITED", "Превышена частота операций")


def audit(db: AsyncSession, request: Request, user: User, action: str, resource: str):
    """Событие пишется в той же транзакции без тела запроса, токенов и пароля."""
    db.add(
        AuditEvent(
            user_id=user.id,
            action=action,
            resource_id=resource,
            request_id=request.state.request_id,
            created_at=utcnow(),
        )
    )


class Credentials(BaseModel):
    model_config = ConfigDict(extra="forbid")
    password: str = Field(min_length=1, max_length=1024, repr=False)
    code: str | None = Field(default=None, pattern=r"^([0-9]{6}|[0-9a-fA-F]{32})$", repr=False)


class LoginRequest(Credentials):
    model_config = ConfigDict(extra="forbid")
    login: str = Field(min_length=1, max_length=120, pattern=r"^\S+$")


class SaveRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    preview_id: ResourceId
    base_version: int = Field(ge=0, strict=True, le=2147483646)
    note: str = Field(max_length=1000)


async def verify_password(request: Request, user: User | None, password: str):
    """Проверка Argon2 вне цикла событий с общим пределом памяти для входа и повторной проверки."""
    if not HASH_SLOTS.acquire(blocking=False):
        problem(request, 429, "RATE_LIMITED", "Слишком много попыток входа")
    try:
        active = user and user.active and user.role in {"planner", "viewer", "admin"}
        try:
            valid = await run_in_threadpool(
                PASSWORDS.verify, user.password_hash if active else DUMMY_HASH, password
            )
        except (VerificationError, InvalidHashError):
            valid = False
        if not valid or not active:
            problem(request, 401, "UNAUTHENTICATED", "Неверный логин или пароль")
        if PASSWORDS.check_needs_rehash(user.password_hash):
            user.password_hash = await run_in_threadpool(PASSWORDS.hash, password)
    finally:
        HASH_SLOTS.release()


async def verify_factor(request: Request, db: AsyncSession, user: User, code: str | None):
    """Второй фактор проверяем только после пароля, не выдавая сессию до завершения входа."""
    factor = await db.get(SecondFactor, user.id)
    if factor and not factor.pending_session and (not code or not await consume(db, factor, code)):
        problem(request, 401, "TOTP_REQUIRED", "Введите новый код из приложения или резервный код")


LOGIN_ATTEMPTS = 8


@router.post("/auth/login", operation_id="login", response_model=SessionResponse)
async def login(
    payload: LoginRequest, request: Request, response: Response, db: AsyncSession = Depends(get_db)
):
    """Ограничиваем память Argon2 и одинаково проверяем неизвестные и отключённые записи."""
    policy = request.app.state.policy
    limiter = request.app.state.limiter
    subject = hashlib.sha256(payload.login.casefold().encode()).hexdigest()
    if not limiter.allow("login", subject, LOGIN_ATTEMPTS):
        problem(request, 429, "RATE_LIMITED", "Слишком много попыток входа")
    user = await db.scalar(select(User).where(User.login == payload.login).with_for_update())
    await verify_password(request, user, payload.password)
    await verify_factor(request, db, user, payload.code)
    public_id = str(uuid.uuid4())
    agent = request.headers.get("user-agent", "")
    browser = next(
        (
            title
            for marker, title in (
                ("Edg/", "Edge"),
                ("Firefox/", "Firefox"),
                ("Chrome/", "Chrome"),
                ("Safari/", "Safari"),
            )
            if marker in agent
        ),
        "Браузер",
    )
    platform = next(
        (name for name in ("Windows", "Android", "iPhone", "Macintosh", "Linux") if name in agent), ""
    )
    old = policy.session_id(request)
    if old:
        await db.execute(update(SessionEntity).where(SessionEntity.id_hash == old).values(revoked=1))
    raw, csrf = secrets.token_urlsafe(36), secrets.token_urlsafe(32)
    db.add(
        SessionEntity(
            public_id=public_id,
            created_at=utcnow(),
            last_active=utcnow(),
            device=" · ".join(filter(None, (browser, platform))),
            id_hash=hashlib.sha256(raw.encode()).hexdigest(),
            user_id=user.id,
            csrf_hash=hashlib.sha256(csrf.encode()).hexdigest(),
            csrf_token="",
            expires_at=utcnow() + timedelta(hours=policy.hours),
            revoked=0,
        )
    )
    audit(db, request, user, "auth.login", user.id)
    await db.commit()
    for name, value in ((policy.cookie, policy.sign(raw)), (policy.csrf, csrf)):
        response.set_cookie(
            name,
            value,
            httponly=True,
            secure=policy.secure,
            samesite="strict",
            path="/",
            max_age=policy.hours * 3600,
        )
    return {
        "user": {"id": user.id, "login": user.login, "role": user.role},
        "csrf_token": csrf,
        "session_id": public_id,
        "idle_seconds": policy.idle,
    }


@router.get("/auth/me", operation_id="getSession", response_model=SessionResponse)
def me(user: User = Depends(current_user), request: Request = None, db: AsyncSession = Depends(get_db)):
    return {
        "user": {"id": user.id, "login": user.login, "role": user.role},
        "csrf_token": csrf_cookie(request),
        "session_id": request.state.session.public_id,
        "idle_seconds": request.app.state.policy.idle,
    }


@router.post("/auth/logout", operation_id="logout", status_code=204)
async def logout(
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(current_user),
):
    check_post(request, db, user)
    request.state.session.revoked = 1
    audit(db, request, user, "auth.logout", user.id)
    await db.commit()
    policy = request.app.state.policy
    for name in (policy.cookie, policy.csrf):
        response.delete_cookie(name, path="/", secure=policy.secure, httponly=True, samesite="strict")


class Imported(BaseModel):
    dataset: ImportRecord
    inputs: Inputs


class ImportList(BaseModel):
    items: list[ImportRecord]


class PlanList(BaseModel):
    items: list[Summary]


@router.get("/imports", operation_id="listImports", response_model=ImportList)
async def list_imports(db: AsyncSession = Depends(get_db), user: User = Depends(current_user)):
    records = (await db.scalars(select(Dataset).order_by(Dataset.created_at.desc()))).all()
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


@router.post(
    "/imports",
    operation_id="createImport",
    status_code=201,
    response_model=ImportRecord,
    responses={200: {"model": MonthlyPlan}},
)
async def create_import(
    request: Request,
    response: Response,
    file: UploadFile = File(...),
    idempotency_key: str = Header(alias="Idempotency-Key"),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(require_role("planner")),
):
    check_post(request, db, user)
    if file.content_type != "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
        problem(request, 415, "UNSUPPORTED_FILE", "Требуется XLSX")
    content = await file.read(10 * 1024 * 1024 + 1)
    try:
        inputs, digest = await run_in_threadpool(parse_upload, content)
    except ImportFailure as error:
        problem(request, error.status, error.code, "Проверьте исходную книгу", error.issues)
    cached = await idempotent(db, user, "imports", idempotency_key, digest, response)
    if cached:
        return cached
    if isinstance(inputs, MonthlyPlan):
        from fastapi.responses import JSONResponse

        return JSONResponse(content=inputs.model_dump(mode="json"), headers={"Cache-Control": "no-store"})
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
    await db.flush()
    body = import_record(dataset)
    await store_idempotency(db, user, "imports", idempotency_key, digest, 201, body)
    audit(db, request, user, "import.created", dataset.id)
    await db.commit()
    return body


@router.get("/imports/{dataset_id}", operation_id="getImport", response_model=Imported)
async def get_import(
    dataset_id: ResourceId,
    request: Request,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(current_user),
):
    dataset = await db.get(Dataset, dataset_id)
    if not dataset:
        problem(request, 404, "NOT_FOUND", "Набор не найден")
    return {"dataset": import_record(dataset), "inputs": Inputs.model_validate_json(dataset.inputs)}


@router.post("/training/calculate", operation_id="calculatePractice", response_model=Result)
async def calculate_practice(
    payload: PracticeOrder,
    request: Request,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(current_user),
):
    """Доступно всем сотрудникам. Нет записи плана и нет идентификатора для сохранения."""
    check_post(request, db, user)
    return practice_plan(payload)


@router.post("/plans/preview", operation_id="createPreview", response_model=PreviewResponse)
async def create_preview(
    payload: PreviewRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(require_role("planner")),
):
    check_post(request, db, user)
    if not RESOURCE_PATTERN.fullmatch(payload.dataset_id):
        problem(request, 422, "VALIDATION_ERROR", "Неверный идентификатор набора")
    dataset = await db.get(Dataset, payload.dataset_id)
    if not dataset:
        problem(request, 404, "NOT_FOUND", "Набор не найден")
    current_version = dataset.latest_version
    if current_version != payload.base_version:
        problem(request, 409, "VERSION_CONFLICT", "Версия набора изменилась", current_version=current_version)
    base = dataset
    previous = None
    if current_version:
        base = await db.scalar(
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
        result = await run_in_threadpool(calculate, inputs, payload, previous)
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
    await db.commit()
    return {
        "preview_id": preview.id,
        "expires_at": local_time(preview.expires_at),
        "dataset_id": dataset.id,
        "base_version": payload.base_version,
        "inputs": inputs,
        "result": result,
    }


@router.post("/plans", operation_id="savePlan", status_code=201, response_model=Plan)
async def save_plan(
    payload: SaveRequest,
    request: Request,
    response: Response,
    idempotency_key: str = Header(alias="Idempotency-Key"),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(require_role("planner")),
):
    """Связываем владельца и срок предпросмотра с атомарным изменением версии и аудитом."""
    check_post(request, db, user)
    payload_data = payload.model_dump(mode="json")
    digest = hashlib.sha256(json.dumps(payload_data, sort_keys=True).encode()).hexdigest()
    cached = await idempotent(db, user, "plans", idempotency_key, digest, response)
    if cached:
        return cached
    preview = await db.get(PreviewEntity, payload.preview_id)
    if not preview:
        problem(request, 404, "NOT_FOUND", "Предпросмотр не найден")
    if preview.user_id != user.id:
        problem(request, 403, "FORBIDDEN", "Предпросмотр принадлежит другому пользователю")
    if local_time(preview.expires_at) <= utcnow():
        problem(request, 410, "PREVIEW_EXPIRED", "Предпросмотр истёк")
    if preview.base_version != payload.base_version:
        problem(request, 409, "VERSION_CONFLICT", "Базовая версия не совпадает")
    dataset = await db.get(Dataset, preview.dataset_id)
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
    locked_dataset = await db.scalar(select(Dataset).where(Dataset.id == dataset.id).with_for_update())
    updated = await db.execute(
        update(Dataset)
        .where(Dataset.id == dataset.id, Dataset.latest_version == preview.base_version)
        .values(latest_version=preview.base_version + 1)
    )
    if updated.rowcount != 1:
        await db.rollback()
        await db.refresh(locked_dataset)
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
    await db.flush()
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
    await store_idempotency(db, user, "plans", idempotency_key, digest, 201, body)
    audit(db, request, user, "plan.saved", entity.id)
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        problem(request, 409, "VERSION_CONFLICT", "Параллельное сохранение создало новую версию")
    return body


@router.get("/plans", operation_id="listPlans", response_model=PlanList)
async def list_plans(
    dataset_id: ResourceId, db: AsyncSession = Depends(get_db), user: User = Depends(current_user)
):
    records = (
        await db.scalars(
            select(PlanEntity).where(PlanEntity.dataset_id == dataset_id).order_by(PlanEntity.version.desc())
        )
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


async def get_plan_entity(plan_id: ResourceId, request: Request, db: AsyncSession):
    entity = await db.get(PlanEntity, plan_id)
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
async def get_plan(
    plan_id: ResourceId,
    request: Request,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(current_user),
):
    return plan_dict(await get_plan_entity(plan_id, request, db))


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
async def export_plan(
    plan_id: ResourceId,
    request: Request,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(current_user),
):
    plan = plan_dict(await get_plan_entity(plan_id, request, db))
    response = await run_in_threadpool(build_export, plan)
    # Фиксируем успешное формирование файла до отправки, получение файла клиентом неизвестно.
    audit(db, request, user, "plan.export", plan_id)
    await db.commit()
    return response


def build_export(plan: Plan):
    """Формируем XLSX вне цикла событий. Текстовые ячейки не должны становиться формулами."""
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
    application = FastAPI(
        lifespan=lifespan,
        title="BIONIX Planning API",
        version="1.0.0",
        docs_url=None,
        redoc_url=None,
        openapi_url=None,
    )
    application.state.policy = Policy()
    application.state.limiter = Limiter()
    application.add_middleware(Guard)

    def generate_openapi():
        if application.openapi_schema:
            return application.openapi_schema
        schema = get_openapi(title=application.title, version=application.version, routes=application.routes)
        schema.setdefault("components", {}).setdefault("securitySchemes", {})["sessionCookie"] = {
            "type": "apiKey",
            "in": "cookie",
            "name": application.state.policy.cookie,
        }
        schema["components"]["securitySchemes"]["csrfCookie"] = {
            "type": "apiKey",
            "in": "cookie",
            "name": application.state.policy.csrf,
        }
        for path, methods in schema["paths"].items():
            for method, operation in methods.items():
                if method == "post":
                    operation.setdefault("parameters", []).append(
                        {"name": "Origin", "in": "header", "required": True, "schema": {"type": "string"}}
                    )
                if path == "/api/v1/auth/login":
                    continue
                operation["security"] = [{"sessionCookie": []}]
                if method == "post" or path == "/api/v1/auth/me":
                    operation["security"][0]["csrfCookie"] = []
                if method != "post":
                    continue
                operation.setdefault("parameters", []).append(
                    {"name": "X-CSRF-Token", "in": "header", "required": True, "schema": {"type": "string"}}
                )
        application.openapi_schema = schema
        return schema

    application.openapi = generate_openapi

    @application.exception_handler(HTTPException)
    async def http_error(request: Request, error: HTTPException):
        from fastapi.responses import JSONResponse

        detail = error.detail
        if isinstance(detail, dict) and "error" in detail:
            detail["error"]["request_id"] = getattr(request.state, "request_id", "")
            return JSONResponse(
                status_code=error.status_code,
                content=detail,
                headers={"Retry-After": str(WINDOW)} if error.status_code == 429 else None,
            )
        return JSONResponse(
            status_code=error.status_code,
            content={
                "error": {
                    "code": "FILE_TOO_LARGE" if error.status_code == 413 else "BAD_REQUEST",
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
                        for issue in error.errors()[:30]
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

    from app.api.account import account
    from app.api.workspace import extra

    application.include_router(account)
    application.include_router(extra)
    application.include_router(router)
    return application


app = create_app()
