"""Проверка второго фактора без передачи секретов во внешние сервисы."""

import base64
import hashlib
import json
import os
import secrets
import time
from pathlib import Path

import pyotp
from cryptography.fernet import Fernet, InvalidToken
from sqlalchemy import update
from sqlalchemy.ext.asyncio import AsyncSession

from app.infrastructure.entities import SecondFactor

SETUP_TTL = 600


def cipher(*, create: bool = False) -> Fernet:
    """Отдельный ключ шифрования. В локальном режиме создаём файл только при первой настройке."""
    configured = os.getenv("TOTP_KEY")
    if configured:
        key = bytes.fromhex(configured)
    else:
        path = Path(__file__).resolve().parents[2] / ".totp.key"
        if create and not path.exists():
            try:
                with os.fdopen(os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600), "wb") as stream:
                    stream.write(secrets.token_bytes(32))
            except FileExistsError:
                # Другой процесс уже создал ключ, читаем только с диска.
                if not path.is_file():
                    raise
        key = path.read_bytes()
    return Fernet(base64.urlsafe_b64encode(key))


def prepare(user_id: str) -> tuple[str, str]:
    """В БД сохраняем только шифротекст с привязкой к владельцу."""
    secret = pyotp.random_base32()
    encrypted = cipher(create=True).encrypt(json.dumps([user_id, secret]).encode()).decode()
    return secret, encrypted


def matching_step(factor: SecondFactor, code: str) -> int | None:
    """Допускаем сдвиг часов на один интервал. Повтор кода исключает атомарная запись счётчика."""
    try:
        owner, secret = json.loads(
            cipher().decrypt(factor.encrypted.encode(), ttl=SETUP_TTL if factor.pending_session else None)
        )
    except InvalidToken:
        return None
    if owner != factor.user_id:
        return None
    otp = pyotp.TOTP(secret)
    step = int(time.time()) // otp.interval
    for candidate in (step, step - 1, step + 1):
        if secrets.compare_digest(otp.at(candidate * otp.interval), code):
            return candidate
    return None


def recovery_digest(code: str) -> str:
    return hashlib.sha256(code.lower().encode()).hexdigest()


async def consume(db: AsyncSession, factor: SecondFactor, code: str) -> bool:
    """В той же транзакции с входом расходуем один код. Условный UPDATE защищает от гонки."""
    query = update(SecondFactor).where(
        SecondFactor.user_id == factor.user_id,
        SecondFactor.encrypted == factor.encrypted,
        SecondFactor.pending_session.is_(None),
    )
    if len(code) == 32:
        hashes = json.loads(factor.recovery)
        digest = recovery_digest(code)
        if digest not in hashes:
            return False
        hashes.remove(digest)
        query = query.where(SecondFactor.recovery == factor.recovery).values(recovery=json.dumps(hashes))
    else:
        step = matching_step(factor, code)
        if step is None:
            return False
        query = query.where(SecondFactor.last_step < step).values(last_step=step)
    return (await db.execute(query)).rowcount == 1
