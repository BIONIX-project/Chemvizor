"""Управление защитой собственного рабочего места. Владелец всегда определяется по сессии."""

import json
import secrets
from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.routes import (
    Credentials,
    audit,
    check_post,
    current_user,
    get_db,
    idle_left,
    local_time,
    problem,
    utcnow,
    verify_factor,
    verify_password,
)
from app.domain.models import ResourceId
from app.infrastructure.entities import AuditEvent, PlanEntity, SecondFactor, SessionEntity, User
from app.services.factors import matching_step, prepare, recovery_digest

account = APIRouter(prefix="/api/v1/auth")
DB = Annotated[AsyncSession, Depends(get_db)]
Actor = Annotated[User, Depends(current_user)]


class State(BaseModel):
    session_id: str
    remaining: float
    totp: bool


class Device(BaseModel):
    session_id: str
    device: str
    current: bool
    created_at: datetime
    last_active: datetime | None
    expires_at: datetime


class Export(BaseModel):
    event_id: int
    employee: str
    created_at: datetime
    version: int
    dataset_id: str
    plan_id: str


class Target(BaseModel):
    model_config = ConfigDict(extra="forbid")
    session_id: ResourceId


class Confirmation(BaseModel):
    model_config = ConfigDict(extra="forbid")
    code: str = Field(pattern=r"^[0-9]{6}$", repr=False)


@account.get("/status")
async def status(request: Request, db: DB, user: Actor) -> State:
    session = request.state.session
    factor = await db.get(SecondFactor, user.id)
    return State(
        session_id=session.public_id,
        remaining=idle_left(request, session),
        totp=bool(factor and not factor.pending_session),
    )


@account.post("/activity")
async def activity(request: Request, db: DB, user: Actor) -> State:
    """Обновление после пользовательского действия не может отменить параллельную блокировку."""
    check_post(request, db, user)
    session = request.state.session
    updated = await db.execute(
        update(SessionEntity)
        .where(
            SessionEntity.id_hash == session.id_hash,
            SessionEntity.revoked == 0,
            SessionEntity.last_active.is_not(None),
        )
        .values(last_active=utcnow())
    )
    if not updated.rowcount:
        problem(request, 423, "LOCKED", "Рабочее место заблокировано")
    await db.commit()
    return await status(request, db, user)


@account.post("/lock", status_code=204)
async def lock(request: Request, db: DB, user: Actor):
    check_post(request, db, user)
    session = request.state.session
    if session.last_active:
        session.last_active = None
        audit(db, request, user, "auth.lock", session.public_id)
        await db.commit()


@account.post("/unlock")
async def unlock(data: Credentials, request: Request, db: DB, user: Actor) -> State:
    """Разблокировка сохраняет владельца и абсолютный срок сессии, не выдаёт новый вход."""
    check_post(request, db, user)
    await verify_password(request, user, data.password)
    await verify_factor(request, db, user, data.code)
    session = request.state.session
    session.last_active = utcnow()
    audit(db, request, user, "auth.unlock", session.public_id)
    await db.commit()
    return await status(request, db, user)


@account.get("/sessions")
async def sessions(request: Request, db: DB, user: Actor) -> list[Device]:
    rows = await db.scalars(
        select(SessionEntity)
        .where(
            SessionEntity.user_id == user.id, SessionEntity.revoked == 0, SessionEntity.expires_at > utcnow()
        )
        .order_by(SessionEntity.created_at.desc())
    )
    return [
        Device(
            session_id=s.public_id,
            current=s == request.state.session,
            device=s.device,
            created_at=local_time(s.created_at),
            last_active=local_time(s.last_active) if s.last_active else None,
            expires_at=local_time(s.expires_at),
        )
        for s in rows
    ]


@account.post("/sessions/revoke", status_code=204)
async def revoke(data: Target, request: Request, db: DB, user: Actor):
    """Публичный UUID не является токеном. Владелец и актуальность проверяются в самом UPDATE."""
    check_post(request, db, user)
    if data.session_id == request.state.session.public_id:
        problem(request, 409, "CURRENT_SESSION", "Для этого устройства используйте выход")
    result = await db.execute(
        update(SessionEntity)
        .where(
            SessionEntity.user_id == user.id,
            SessionEntity.public_id == data.session_id,
            SessionEntity.revoked == 0,
            SessionEntity.expires_at > utcnow(),
        )
        .values(revoked=1)
        .execution_options(synchronize_session=False)
    )
    if not result.rowcount:
        problem(request, 404, "NOT_FOUND", "Сессия не найдена")
    audit(db, request, user, "auth.revoke", data.session_id)
    await db.commit()


@account.get("/exports")
async def exports(db: DB, user: Actor, before: int | None = None) -> list[Export]:
    """Журнал формирований XLSX, без содержимого заказов. Доступ только к собственным событиям."""
    query = (
        select(AuditEvent, PlanEntity.version, PlanEntity.dataset_id)
        .join(PlanEntity, PlanEntity.id == AuditEvent.resource_id)
        .where(AuditEvent.user_id == user.id, AuditEvent.action == "plan.export")
    )
    if before is not None:
        query = query.where(AuditEvent.id < before)
    rows = await db.execute(query.order_by(AuditEvent.id.desc()).limit(50))
    return [
        Export(
            event_id=e.id,
            employee=user.login,
            created_at=local_time(e.created_at),
            version=v,
            dataset_id=d,
            plan_id=e.resource_id,
        )
        for e, v, d in rows
    ]


async def change_factor(db: AsyncSession, request: Request, user: User, action: str):
    """Изменение второго фактора атомарно отзывает остальные входы и фиксируется в аудите."""
    await db.execute(
        update(SessionEntity)
        .where(SessionEntity.user_id == user.id, SessionEntity.id_hash != request.state.session.id_hash)
        .values(revoked=1)
    )
    audit(db, request, user, action, user.id)
    await db.commit()


@account.post("/totp/setup")
async def setup(data: Credentials, request: Request, db: DB, user: Actor) -> dict[str, str]:
    """Только подтверждённая паролем сессия может создать временный ключ для привязки."""
    check_post(request, db, user)
    await verify_password(request, user, data.password)
    factor = await db.get(SecondFactor, user.id, with_for_update=True)
    if factor and not factor.pending_session:
        problem(request, 409, "ALREADY_ENABLED", "Двухфакторный вход уже включён")
    secret, encrypted = prepare(user.id)
    if not factor:
        factor = SecondFactor(user_id=user.id)
        db.add(factor)
    factor.encrypted = encrypted
    factor.pending_session = request.state.session.public_id
    audit(db, request, user, "totp.setup", user.id)
    await db.commit()
    return {"secret": secret}


@account.post("/totp/confirm")
async def confirm(data: Confirmation, request: Request, db: DB, user: Actor) -> dict[str, list[str]]:
    """До первого корректного кода защита не активна. Резервные коды показываются один раз."""
    check_post(request, db, user)
    await db.scalar(select(User.id).where(User.id == user.id).with_for_update())
    factor = await db.get(SecondFactor, user.id, with_for_update=True)
    if not factor or factor.pending_session != request.state.session.public_id:
        problem(request, 409, "SETUP_REQUIRED", "Начните подключение заново")
    step = matching_step(factor, data.code)
    if step is None:
        problem(request, 422, "INVALID_CODE", "Проверьте код и время. Ключ действует 10 минут")
    codes = [secrets.token_hex(16) for _ in range(5)]
    result = await db.execute(
        update(SecondFactor)
        .where(
            SecondFactor.user_id == user.id,
            SecondFactor.pending_session == request.state.session.public_id,
            SecondFactor.encrypted == factor.encrypted,
        )
        .values(
            last_step=step,
            pending_session=None,
            recovery=json.dumps([recovery_digest(code) for code in codes]),
        )
    )
    if result.rowcount != 1:
        problem(request, 409, "SETUP_REQUIRED", "Начните подключение заново")
    await change_factor(db, request, user, "totp.enabled")
    return {"codes": codes}


@account.post("/totp/disable", status_code=204)
async def disable(data: Credentials, request: Request, db: DB, user: Actor):
    """Отключение требует повторной проверки обоих факторов, включая одноразовость кода."""
    check_post(request, db, user)
    await verify_password(request, user, data.password)
    await db.scalar(select(User.id).where(User.id == user.id).with_for_update())
    factor = await db.get(SecondFactor, user.id, with_for_update=True)
    if not factor or factor.pending_session:
        problem(request, 409, "NOT_ENABLED", "Двухфакторный вход не подключён")
    await verify_factor(request, db, user, data.code)
    await db.delete(factor)
    await change_factor(db, request, user, "totp.disabled")
