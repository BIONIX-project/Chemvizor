"""Версионный справочник и независимые снимки входящих заказов."""

import uuid
from datetime import timedelta
from hashlib import sha256
from pathlib import Path

from fastapi import APIRouter, Depends, Request, UploadFile
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.concurrency import run_in_threadpool
from xlrd.biffh import XLRDError
from xlrd.compdoc import CompDocError

from app.api.routes import (
    audit,
    check_post,
    current_user,
    get_db,
    import_record,
    problem,
    require_role,
    utcnow,
)
from app.domain.models import ImportRecord, Inputs, Order, Stock
from app.domain.planner import apply_changes
from app.infrastructure.entities import Dataset, Revision, User, Workspace
from app.services.importer import ImportFailure
from app.services.intake import analyze

extra = APIRouter(prefix="/api/v1")


class WorkspaceInput(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    version: int = Field(strict=True, ge=0, le=2147483646)


class Catalog(WorkspaceInput):
    version: int = Field(default=0, strict=True, ge=0, le=2147483646)
    inputs: Inputs
    aliases: dict[str, str] = {}
    headers: dict[str, str] = {}
    archived: list[str] = []


async def read(db):
    row = await db.get(Workspace, "catalog")
    if row:
        return Catalog.model_validate_json(row.payload)
    return read_seed()


@extra.get("/catalog")
async def catalog(db: AsyncSession = Depends(get_db), user: User = Depends(current_user)) -> Catalog:
    return await read(db)


@extra.get("/catalog/history")
async def history(db: AsyncSession = Depends(get_db), user: User = Depends(current_user)):
    return [
        {"version": r.version, "actor": r.actor, "time": r.created_at, "note": r.note}
        for r in await db.scalars(select(Revision).order_by(Revision.version.desc()).limit(50))
    ]


@extra.get("/catalog/history/{version}")
async def previous(
    version: int, request: Request, db: AsyncSession = Depends(get_db), user: User = Depends(current_user)
) -> Catalog:
    r = await db.get(Revision, version)
    if not r:
        problem(request, 404, "NOT_FOUND", "Версия не найдена")
    return Catalog.model_validate_json(r.payload)


async def write(db, request, user, c, note):
    """Фиксируем новый снимок с проверкой версии в одной транзакции с аудитом."""
    i = c.inputs
    machines = {m.machine_id for m in i.machines}
    codes = {s.sku for s in i.skus}
    if (
        i.orders
        or i.locks
        or i.absences
        or i.outages
        or len(machines) != len(i.machines)
        or len(codes) != len(i.skus)
        or len({t.team_id for t in i.teams}) != len(i.teams)
        or len({(t.area, t.shift) for t in i.teams}) != len(i.teams)
        or len({s.sku for s in i.stocks}) != len(i.stocks)
        or len({(s.sku, s.kind) for s in i.supplies}) != len(i.supplies)
        or not set(c.aliases.values()) <= codes
        or not set(c.archived) <= codes
        or any(not {s.primary, *s.alternatives} <= machines or not s.name.strip() for s in i.skus)
        or any(t.absent_men or t.absent_women for t in i.teams)
    ):
        problem(
            request,
            422,
            "VALIDATION_ERROR",
            "Проверьте повторы кодов, связи станков, товаров и бригад. Временные события вводятся в плане.",
        )
    try:
        apply_changes(i, [])
    except ValueError as e:
        problem(request, 422, "VALIDATION_ERROR", str(e))
    old = c.version
    c.version += 1
    data = c.model_dump_json()
    if old:
        if not (
            await db.execute(
                update(Workspace)
                .where(Workspace.key == "catalog", Workspace.version == old)
                .values(version=c.version, payload=data)
            )
        ).rowcount:
            problem(request, 409, "VERSION_CONFLICT", "Обновите справочник перед сохранением")
    else:
        if await db.get(Workspace, "catalog"):
            problem(request, 409, "VERSION_CONFLICT", "Справочник изменён")
        db.add(Workspace(key="catalog", version=1, payload=data))
        db.add(
            Revision(
                version=0,
                payload=read_seed().model_dump_json(),
                actor=user.login,
                created_at=utcnow(),
                note="Исходный справочник",
            )
        )
    db.add(Revision(version=c.version, payload=data, actor=user.login, created_at=utcnow(), note=note))
    audit(db, request, user, "catalog.saved", str(c.version))


def read_seed():
    return Catalog(
        inputs=Inputs.model_validate_json((Path(__file__).parents[1] / "domain/reference.json").read_bytes())
    )


@extra.post("/catalog")
async def save(
    c: Catalog,
    request: Request,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(require_role("planner")),
) -> Catalog:
    check_post(request, db, user)
    await write(db, request, user, c, "Редактирование справочника")
    await db.commit()
    return c


@extra.post("/intake/analyze")
async def inspect(
    file: UploadFile,
    request: Request,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(require_role("planner")),
):
    check_post(request, db, user)
    data = await file.read(10485761)
    if len(data) > 10485760:
        problem(request, 413, "FILE_TOO_LARGE", "Максимум 10 МиБ на книгу")
    c = await read(db)
    try:
        return dict(
            await run_in_threadpool(analyze, data, (file.filename or "Excel")[:200], c), version=c.version
        )
    except ImportFailure:
        raise
    except (
        ValueError,
        TypeError,
        KeyError,
        IndexError,
        OverflowError,
        OSError,
        XLRDError,
        CompDocError,
    ) as e:
        problem(
            request,
            422,
            "VALIDATION_ERROR",
            str(e)
            if type(e) is ValueError
            and str(e).startswith(("Не нашёл", "Слишком", "Неизвестная единица", "Книга содержит"))
            else "Проверьте формат книги, даты и количество",
        )


class Batch(WorkspaceInput):
    orders: list[Order] = Field(min_length=1, max_length=5000)
    name: str = Field(max_length=255)
    aliases: dict[str, str] = {}
    even: bool = False
    stocks: list[Stock] = Field(default_factory=list, max_length=5000)


@extra.post("/intake/create")
async def create(
    batch: Batch,
    request: Request,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(require_role("planner")),
) -> ImportRecord:
    """Повтор того же набора возвращает прежнюю книгу. Новая ревизия изолирована от сохранённых планов."""
    check_post(request, db, user)
    c = await read(db)
    if c.version != batch.version:
        problem(request, 409, "VERSION_CONFLICT", "Справочник изменился. Загрузите файл заново.")
    i = c.inputs.model_copy(deep=True)
    if not c.version or batch.aliases and any(c.aliases.get(k) != v for k, v in batch.aliases.items()):
        c.aliases.update(batch.aliases)
        await write(db, request, user, c, "Сопоставление товаров")
    i.catalog_version = c.version
    active = {s.sku for s in i.skus} - set(c.archived)
    overrides = {stock.sku: stock for stock in batch.stocks}
    if not overrides.keys() <= active or len(overrides) != len(batch.stocks):
        problem(request, 422, "VALIDATION_ERROR", "Проверьте позиции остатков")
    i.stocks = [s for s in i.stocks if s.sku not in overrides] + list(overrides.values())
    for o in batch.orders:
        if (
            o.sku not in active
            or not o.customer.strip()
            or o.qty > 10**12
            or (o.period_start and not 0 <= (o.ship_date - o.period_start).days <= 365)
        ):
            problem(request, 422, "VALIDATION_ERROR", "Проверьте товар, покупателя, объём и сроки")
        if len(i.orders) >= 5000:
            problem(request, 422, "VALIDATION_ERROR", "Сократите период до 5000 партий")
        if batch.even and o.period_start:
            days = [
                o.period_start + timedelta(days=n) for n in range((o.ship_date - o.period_start).days + 1)
            ]
            days = [d for d in days if d not in (i.closed_days or [])]
            if not days:
                problem(request, 422, "VALIDATION_ERROR", "Нет рабочих дней в периоде")
            for n, d in enumerate(days):
                qty = (n + 1) * o.qty // len(days) - n * o.qty // len(days)
                if qty:
                    i.orders.append(
                        o.model_copy(
                            update={
                                "qty": qty,
                                "period_start": d,
                                "ship_date": d,
                                "order_id": f"{o.order_id[:66]}-{d}",
                            }
                        )
                    )
        else:
            i.orders.append(o)
    if len(i.orders) > 5000 or len({o.order_id for o in i.orders}) != len(i.orders):
        problem(request, 422, "VALIDATION_ERROR", "Повтор строк или больше 5000 партий. Проверьте выбор.")
    if (
        max(o.ship_date for o in i.orders) - min(o.period_start or o.ship_date for o in i.orders)
    ).days >= 366:
        problem(request, 422, "VALIDATION_ERROR", "Выберите период до 366 дней")
    data = i.model_dump_json()
    digest = sha256(data.encode()).hexdigest()
    did = str(uuid.uuid5(uuid.NAMESPACE_URL, "bionix/" + digest))
    existing = await db.get(Dataset, did)
    if existing:
        await db.commit()
        return import_record(existing)
    b = Dataset(
        id=did,
        filename=batch.name,
        sha256=digest,
        created_at=utcnow(),
        latest_version=0,
        inputs=data,
        warnings="[]",
    )
    db.add(b)
    await db.flush()
    audit(db, request, user, "intake.created", did)
    await db.commit()
    return import_record(b)


class Draft(WorkspaceInput):
    content: str = Field(max_length=4000000)


@extra.get("/intake/draft")
async def draft(db: AsyncSession = Depends(get_db), user: User = Depends(require_role("planner"))) -> Draft:
    row = await db.get(Workspace, "draft:" + user.id)
    return Draft(version=row.version, content=row.payload) if row else Draft(version=0, content="")


@extra.post("/intake/draft")
async def store(
    d: Draft,
    request: Request,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(require_role("planner")),
) -> Draft:
    """Черновик принадлежит текущему планировщику, вторая вкладка не перетирает изменения."""
    check_post(request, db, user)
    key = "draft:" + user.id
    if not d.version and not await db.get(Workspace, key):
        db.add(Workspace(key=key, version=1, payload=d.content))
    elif not (
        await db.execute(
            update(Workspace)
            .where(Workspace.key == key, Workspace.version == d.version)
            .values(version=d.version + 1, payload=d.content)
        )
    ).rowcount:
        problem(request, 409, "VERSION_CONFLICT", "Черновик изменён в другой вкладке. Обновите страницу.")
    audit(db, request, user, "draft.saved", user.id)
    await db.commit()
    return Draft(version=d.version + 1, content=d.content)
