import os
import uuid
from pathlib import Path

import pytest
from argon2 import PasswordHasher
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import NullPool

from app.api.routes import app, get_db
from app.infrastructure.db import Base
from app.infrastructure.entities import User


@pytest.fixture
def client(monkeypatch, tmp_path):
    path = (tmp_path / "test.db").as_posix()
    engine = create_engine("sqlite:///" + path)
    api_engine = create_async_engine("sqlite+aiosqlite:///" + path, poolclass=NullPool)
    api_session = async_sessionmaker(api_engine, expire_on_commit=False)
    TestingSession = sessionmaker(engine, expire_on_commit=False)
    Base.metadata.create_all(engine)
    with TestingSession.begin() as session:
        session.add(
            User(
                id=str(uuid.uuid4()),
                login="planner",
                password_hash=PasswordHasher().hash("Test-password-1234"),
                role="planner",
                active=1,
            )
        )
        session.add(
            User(
                id=str(uuid.uuid4()),
                login="viewer",
                password_hash=PasswordHasher().hash("Test-password-1234"),
                role="viewer",
                active=1,
            )
        )

    async def override_db():
        async with api_session() as db:
            yield db

    import secrets

    from app.api.protection import Limiter

    monkeypatch.setenv("TOTP_KEY", secrets.token_hex(32))

    monkeypatch.setattr(app.state.policy, "origin", "http://testserver")
    app.state.limiter = Limiter()
    monkeypatch.setenv("COOKIE_SECURE", "false")
    app.state.test_session = TestingSession
    app.dependency_overrides[get_db] = override_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    del app.state.test_session
    Base.metadata.drop_all(engine)
    engine.dispose()


@pytest.fixture
def workbook_bytes():
    return Path(
        os.environ.get("BIONIX_SAMPLE") or Path(__file__).resolve().parents[2] / "BIONIX-demo.xlsx"
    ).read_bytes()


def login(client, name="planner"):
    response = client.post(
        "/api/v1/auth/login",
        json={"login": name, "password": "Test-password-1234"},
        headers={"Origin": "http://testserver"},
    )
    assert response.status_code == 200, response.text
    return response.json()


def csrf(session):
    return {"Origin": "http://testserver", "X-CSRF-Token": session["csrf_token"]}
