"""Политика одного адреса для интерфейса и API БИОНИКС."""

import hashlib
import hmac
import logging
import os
import re
import secrets
import uuid
from collections import deque
from threading import Lock
from time import monotonic
from urllib.parse import urlsplit

from fastapi import HTTPException, Request
from starlette.datastructures import MutableHeaders
from starlette.responses import JSONResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.infrastructure.db import DATABASE_URL

logger = logging.getLogger("bionix.security")
WINDOW = 60
MAX_BUCKETS = 8192
LIMITS = {
    "/api/v1/auth/unlock": 6,
    "/api/v1/auth/totp/setup": 4,
    "/api/v1/auth/totp/confirm": 6,
    "/api/v1/auth/totp/disable": 6,
    "/api/v1/auth/sessions/revoke": 20,
    "/api/v1/training/calculate": 36,
    "/api/v1/plans/preview": 36,
    "/api/v1/plans": 20,
    "/api/v1/imports": 12,
    "/api/v1/intake/analyze": 30,
    "/api/v1/intake/create": 15,
    "/api/v1/catalog": 20,
    "/api/v1/intake/draft": 120,
}
LOGIN = "/api/v1/auth/login"


class Policy:
    """Разрешаем HTTP только для локальной разработки. Ошибки конфигурации прерывают запуск."""

    def __init__(self) -> None:
        self.origin = os.getenv("APP_ORIGIN", "http://127.0.0.1:5173")
        url = urlsplit(self.origin)
        local = url.hostname in {"localhost", "127.0.0.1", "::1"}
        self.secure = url.scheme == "https"
        if (
            not url.hostname
            or url.username is not None
            or url.password is not None
            or self.origin != f"{url.scheme}://{url.netloc}"
            or "*" in self.origin
            or any(c.isspace() for c in self.origin)
            or not (self.secure or (local and url.scheme == "http"))
        ):
            raise ValueError("Нужен точный APP_ORIGIN без пути, вне локальной машины обязателен HTTPS")
        if url.port == 0:
            raise ValueError("Недопустимый порт")
        if os.getenv("COOKIE_SECURE", str(self.secure)).lower() != str(self.secure).lower():
            raise ValueError("COOKIE_SECURE должен соответствовать протоколу APP_ORIGIN")
        self.idle = int(os.getenv("IDLE_SECONDS", "900"))
        if not 60 <= self.idle <= 3600:
            raise ValueError("IDLE_SECONDS должен составлять от 60 до 3600 секунд")
        self.hours = int(os.getenv("SESSION_TTL_HOURS", "12"))
        if not 1 <= self.hours <= 24:
            raise ValueError("Срок сессии должен составлять от 1 до 24 часов")
        secret = os.getenv("SESSION_SIGNING_KEY", "")
        if self.secure and (
            not re.fullmatch("[0-9a-fA-F]{64}", secret)
            or not DATABASE_URL.startswith("postgresql+psycopg://")
        ):
            raise ValueError("Для HTTPS нужны PostgreSQL и SESSION_SIGNING_KEY из 32 случайных байтов в hex")
        self.key = bytes.fromhex(secret) if self.secure else secrets.token_bytes(32)
        if self.secure and (
            not re.fullmatch("[0-9a-fA-F]{64}", os.getenv("TOTP_KEY", ""))
            or os.environ["TOTP_KEY"].lower() == secret.lower()
        ):
            raise ValueError("Для TOTP нужен отдельный ключ TOTP_KEY из 32 случайных байтов в hex")
        prefix = "__Host-" if self.secure else ""
        self.cookie = prefix + "bionix_session"
        self.csrf = prefix + "bionix_csrf"

    def sign(self, raw: str) -> str:
        """Подпись проверяется до запроса к БД. Срок и отзыв проверяются независимо."""
        return raw + "." + hmac.digest(self.key, raw.encode(), "sha256").hex()

    def session_id(self, request: Request) -> str | None:
        value = request.cookies.get(self.cookie, "")
        raw = value.partition(".")[0]
        if not re.fullmatch("[a-zA-Z0-9_-]{48}", raw) or not hmac.compare_digest(
            value.encode(), self.sign(raw).encode()
        ):
            return None
        return hashlib.sha256(raw.encode()).hexdigest()


class Limiter:
    """Скользящее окно одного процесса. Резервируем место атомарно до дорогой операции."""

    def __init__(self) -> None:
        self.lock = Lock()
        self.windows: dict[tuple[str, str], deque[float]] = {}
        self.cleanup = 0.0

    def allow(self, group: str, subject: str, limit: int) -> bool:
        with self.lock:
            now = monotonic()
            cutoff = now - WINDOW
            if now >= self.cleanup:
                self.windows = {k: q for k, q in self.windows.items() if q[-1] > cutoff}
                self.cleanup = now + 5
            key = (group, subject)
            if key not in self.windows and len(self.windows) >= MAX_BUCKETS:
                return False
            queue = self.windows.setdefault(key, deque())
            while queue and queue[0] <= cutoff:
                queue.popleft()
            if len(queue) >= limit:
                return False
            queue.append(now)
            return True


class Guard:
    """Проверяем источник до разбора тела и считаем реальные байты, включая потоковые запросы."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return
        req = Request(scope)
        policy = req.app.state.policy
        req.state.request_id = str(uuid.uuid4())
        path = scope["path"]
        maximum = 16384 if path == LOGIN else 12 * 1024 * 1024
        size = 0
        started = False

        async def limited() -> Message:
            nonlocal size
            message = await receive()
            size += len(message.get("body", b""))
            if size > maximum:
                raise HTTPException(413, "Превышен размер запроса")
            return message

        async def protected(message: Message) -> None:
            nonlocal started
            if message["type"] == "http.response.start":
                started = True
                if message["status"] in {401, 403, 413, 429}:
                    logger.warning("Отказ HTTP %d, запрос %s", message["status"], req.state.request_id)
                headers = MutableHeaders(scope=message)
                headers.update(
                    {
                        "X-Request-ID": req.state.request_id,
                        "Cache-Control": "no-store",
                        "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
                        "X-Frame-Options": "DENY",
                        "X-Content-Type-Options": "nosniff",
                        "X-XSS-Protection": "0",
                        "Referrer-Policy": "no-referrer",
                    }
                )
                if scope["scheme"] == "https":
                    headers["Strict-Transport-Security"] = "max-age=31536000"
            await send(message)

        async def reject(status: int, code: str, message: str) -> None:
            response = JSONResponse(
                {
                    "error": {
                        "code": code,
                        "message": message,
                        "request_id": req.state.request_id,
                        "issues": [],
                        "current_version": None,
                    }
                },
                status_code=status,
                headers={"Retry-After": str(WINDOW)} if status == 429 else None,
            )
            await response(scope, receive, protected)

        if policy.secure and scope["scheme"] != "https":
            return await reject(403, "FORBIDDEN", "Требуется HTTPS")
        if req.method not in {"GET", "HEAD", "OPTIONS"}:
            if req.headers.getlist("origin") != [policy.origin]:
                return await reject(403, "CSRF_INVALID", "Origin не разрешён")
            length = req.headers.get("content-length", "0")
            if not re.fullmatch("[0-9]{1,10}", length) or int(length) > maximum:
                return await reject(413, "FILE_TOO_LARGE", "Превышен размер запроса")
            ip = req.client.host if req.client else "unknown"
            bucket, limit = ("login-ip", 40) if path == LOGIN else ("write-ip", 300)
            if not req.app.state.limiter.allow(bucket, ip, limit):
                return await reject(429, "RATE_LIMITED", "Слишком много запросов")
        try:
            await self.app(scope, limited, protected)
        except Exception as exc:
            # Тексты исключений драйвера и парсера могут содержать исходные данные.
            safe_error = RuntimeError(f"Ошибка запроса {req.state.request_id}")
            logger.exception(
                "Ошибка %s, запрос %s",
                type(exc).__name__,
                req.state.request_id,
                exc_info=(RuntimeError, safe_error, None),
            )
            if not started:
                await reject(500, "INTERNAL_ERROR", "Внутренняя ошибка сервера")
            # Серверу ASGI нужен сигнал ошибки даже при уже начатой передаче файла.
            raise safe_error from None
