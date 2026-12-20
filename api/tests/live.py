"""Изолированная проверка связки Vite, Chrome, FastAPI и SQLite."""

import os
import secrets
import subprocess
import sys
import tempfile
import threading
import time
import uuid
from pathlib import Path

import uvicorn
from argon2 import PasswordHasher


def main():
    with tempfile.TemporaryDirectory() as directory:
        os.environ.update(
            DATABASE_URL="sqlite:///" + (Path(directory) / "test.db").as_posix(),
            APP_ORIGIN="http://127.0.0.1:5186",
            IDLE_SECONDS="60",
            TEST_PYTHON=sys.executable,
            TOTP_KEY=secrets.token_hex(32),
            COOKIE_SECURE="false",
        )
        from app.infrastructure.db import SessionLocal, engine
        from app.infrastructure.entities import User

        subprocess.run([sys.executable, "-m", "alembic", "upgrade", "head"], check=True)
        password = secrets.token_urlsafe(24)
        with SessionLocal.begin() as db:
            db.add(
                User(
                    id=str(uuid.uuid4()),
                    login="planner",
                    active=1,
                    password_hash=PasswordHasher().hash(password),
                    role="planner",
                )
            )
        engine.dispose()
        server = uvicorn.Server(uvicorn.Config("app.main:app", host="127.0.0.1", port=8186))
        thread = threading.Thread(target=server.run)
        thread.start()
        try:
            for _ in range(200):
                if server.started:
                    break
                time.sleep(0.05)
            if not server.started:
                raise RuntimeError("Не удалось запустить тестовый API")
            subprocess.run(
                ["node", "scripts/live.mjs"],
                cwd="../web",
                check=True,
                env={**os.environ, "TEST_PASSWORD": password},
            )
        finally:
            server.should_exit = True
            thread.join()
            engine.dispose()


if __name__ == "__main__":
    main()
