import uuid
from pathlib import Path

import pytest
from argon2 import PasswordHasher
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.routes import app, get_db
from app.infrastructure.db import Base
from app.infrastructure.entities import User


@pytest.fixture
def client(monkeypatch):
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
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

    def override_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    monkeypatch.setenv("APP_ORIGIN", "http://testserver")
    monkeypatch.setenv("COOKIE_SECURE", "false")
    app.dependency_overrides[get_db] = override_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    Base.metadata.drop_all(engine)
    engine.dispose()


@pytest.fixture
def workbook_bytes():
    return (Path(__file__).resolve().parents[2] / "BIONIX-demo.xlsx").read_bytes()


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
