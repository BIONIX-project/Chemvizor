"""Проверка ролей и конкурентной записи только на собственной временной БД Docker."""

import asyncio
import os
import secrets
import subprocess
import sys
import time
import uuid
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from argon2 import PasswordHasher
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text


def docker(*args: str) -> str:
    return subprocess.check_output(["docker", *args], text=True).strip()


def main() -> None:
    """Случайный порт на loopback и tmpfs исключают доступ к рабочей базе и сохранение образца."""
    owner, runtime = secrets.token_hex(32), secrets.token_hex(32)
    os.environ.update(POSTGRES_PASSWORD=owner, APP_DB_PASSWORD=runtime)
    cid = docker(
        "run",
        "--rm",
        "-d",
        "--tmpfs",
        "/var/lib/postgresql/data",
        "-p",
        "127.0.0.1::5432",
        "-e",
        "POSTGRES_PASSWORD",
        "postgres:17-alpine",
    )
    try:
        port = docker("port", cid, "5432/tcp").split(":")[-1]
        host = f"127.0.0.1:{port}/postgres"
        os.environ["DATABASE_URL"] = f"postgresql+psycopg://postgres:{owner}@{host}"
        for _ in range(60):
            if (
                subprocess.run(
                    ["docker", "exec", cid, "pg_isready", "-h", "127.0.0.1", "-U", "postgres"],
                    stdout=subprocess.DEVNULL,
                    check=False,
                ).returncode
                == 0
            ):
                break
            time.sleep(0.5)
        for version in ("0003_workspace", "head"):
            subprocess.run([sys.executable, "-m", "alembic", "upgrade", version], check=True)
        subprocess.run([sys.executable, "-m", "app.infrastructure.grants"], check=True)
        admin = create_engine(os.environ["DATABASE_URL"], hide_parameters=True)
        password = secrets.token_urlsafe(24)
        with admin.begin() as db:
            db.execute(
                text(
                    "INSERT INTO users (id,login,password_hash,role,active) "
                    "VALUES (:id,'test',:hash,'planner',1)"
                ),
                {"id": str(uuid.uuid4()), "hash": PasswordHasher().hash(password)},
            )
        os.environ.update(
            DATABASE_URL=f"postgresql+psycopg://bionix_runtime:{runtime}@{host}",
            APP_ORIGIN="https://testserver",
            SESSION_SIGNING_KEY=secrets.token_hex(32),
            TOTP_KEY=secrets.token_hex(32),
            COOKIE_SECURE="true",
        )
        from app.api.routes import app
        from app.infrastructure.db import engine

        # Асинхронный psycopg использует файловые дескрипторы через SelectorEventLoop на Windows.
        with TestClient(
            app,
            base_url=os.environ["APP_ORIGIN"],
            backend_options={"loop_factory": asyncio.SelectorEventLoop},
        ) as client:
            client.headers["Origin"] = os.environ["APP_ORIGIN"]
            auth = client.post("/api/v1/auth/login", json={"login": "test", "password": password})
            assert auth.status_code == 200
            client.headers["X-CSRF-Token"] = auth.json()["csrf_token"]
            demo = Path(os.environ.get("BIONIX_SAMPLE") or "../BIONIX-demo.xlsx").read_bytes()
            r = client.post(
                "/api/v1/imports",
                headers={"Idempotency-Key": str(uuid.uuid4())},
                files={
                    "file": (
                        "demo.xlsx",
                        demo,
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    )
                },
            )
            assert r.status_code == 201
            data = {
                "dataset_id": r.json()["dataset_id"],
                "base_version": 0,
                "days": 7,
                "start_date": "2026-12-10",
                "as_of": "2026-12-10T07:30:00+03:00",
                "changes": [],
            }
            preview = client.post("/api/v1/plans/preview", json=data).json()["preview_id"]

            def save(key: str):
                return client.post(
                    "/api/v1/plans",
                    headers={"Idempotency-Key": key},
                    json={"preview_id": preview, "base_version": 0, "note": ""},
                )

            key = str(uuid.uuid4())
            with ThreadPoolExecutor(2) as pool:
                a, b = pool.map(save, [key, key])
            assert a.status_code == b.status_code == 201 and a.json() == b.json()
            assert save(str(uuid.uuid4())).status_code == 409
            assert client.post("/api/v1/auth/logout").status_code == 204
        with admin.connect() as db:
            assert db.scalar(text("SELECT count(*) FROM plans")) == 1
            assert db.scalar(text("SELECT count(*) FROM audit_events")) == 4
            assert not db.scalar(text("SELECT has_table_privilege('bionix_runtime','audit_events','DELETE')"))
        engine.dispose()
        admin.dispose()
        print("POSTGRES PASS")
    finally:
        docker("stop", "-t", "2", cid)


if __name__ == "__main__":
    main()
