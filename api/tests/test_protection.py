from tests.conftest import csrf, login


def test_session_contract(client):
    session = login(client)
    r = client.get("/api/v1/auth/me")
    assert r.headers["X-Frame-Options"] == "DENY"
    assert r.json() == session
    headers = csrf(session)
    cookies = dict(client.cookies)
    client.cookies.delete("bionix_csrf")
    assert client.post("/api/v1/auth/logout", headers=headers).status_code == 403
    client.cookies.update(cookies)
    assert client.post("/api/v1/auth/logout", headers=headers).status_code == 204
    client.cookies.update(cookies)
    assert client.get("/api/v1/auth/me").status_code == 401


def test_strict_draft(client):
    headers = csrf(login(client))
    data = {"version": 0, "content": "{}", "unexpected": True}
    assert client.post("/api/v1/intake/draft", headers=headers, json=data).status_code == 422


def test_preview_budget(client, monkeypatch):
    from app.api.protection import LIMITS

    path = "/api/v1/plans/preview"
    monkeypatch.setitem(LIMITS, path, 1)
    headers = csrf(login(client))
    payload = {
        "dataset_id": "00000000-0000-4000-8000-000000000001",
        "base_version": 0,
        "as_of": "2026-12-10T07:30:00+03:00",
        "start_date": "2026-12-10",
        "days": 1,
        "changes": [],
    }
    assert client.post(path, headers=headers, json=payload).status_code == 404
    response = client.post(path, headers=headers, json=payload)
    assert response.status_code == 429 and response.headers["Retry-After"] == "60"


def test_https_policy(client, monkeypatch):
    import secrets

    from fastapi.testclient import TestClient

    from app.api import protection
    from app.api.routes import app

    monkeypatch.setenv("APP_ORIGIN", "https://testserver")
    monkeypatch.setenv("COOKIE_SECURE", "true")
    monkeypatch.setenv("SESSION_SIGNING_KEY", secrets.token_hex(32))
    monkeypatch.setenv("TOTP_KEY", secrets.token_hex(32))
    monkeypatch.setattr(protection, "DATABASE_URL", "postgresql+psycopg://db/test")
    original = app.state.policy
    try:
        app.state.policy = protection.Policy()
        assert client.get("/api/v1/auth/me").status_code == 403
        with TestClient(app, base_url="https://testserver") as secure:
            result = secure.post(
                "/api/v1/auth/login",
                headers={"Origin": "https://testserver"},
                json={"login": "planner", "password": "Test-password-1234"},
            )
            assert result.status_code == 200
            assert result.headers["Strict-Transport-Security"] == "max-age=31536000"
            cookies = result.headers.get_list("set-cookie")
            assert len(cookies) == 2
            for value in cookies:
                assert value.startswith("__Host-") and "Domain=" not in value
                assert all(x in value for x in ("HttpOnly", "Secure", "SameSite=strict", "Path=/"))
            assert secure.get("/api/v1/auth/me").status_code == 200
    finally:
        app.state.policy = original


def test_size_origin_and_id(client):
    assert client.post("/api/v1/auth/login", json={}).status_code == 403
    r = client.post("/api/v1/auth/login", headers={"Origin": "http://testserver"}, content=b" " * 16385)
    assert r.status_code == 413
    login(client)
    assert client.get("/api/v1/plans/not-an-id").status_code == 422


def test_disabled_session_and_audit(client):
    from sqlalchemy import select

    from app.api.routes import app
    from app.infrastructure.entities import AuditEvent, SessionEntity, User

    session = login(client)
    with app.state.test_session.begin() as db:
        assert db.scalar(select(AuditEvent.action)) == "auth.login"
        row = db.scalar(select(SessionEntity))
        assert not row.csrf_token and row.csrf_hash != session["csrf_token"]
        db.get(User, session["user"]["id"]).active = 0
    assert client.get("/api/v1/auth/me").status_code == 401
    with app.state.test_session.begin() as db:
        assert db.scalar(select(SessionEntity.revoked)) == 1


def test_restricted_config(monkeypatch):
    import pytest

    from app.api.protection import Policy

    for origin in ("http://example.org", "https://*", "https://example.org/path"):
        monkeypatch.setenv("APP_ORIGIN", origin)
        with pytest.raises(ValueError):
            Policy()


def test_save_budget(client, monkeypatch):
    import uuid

    from app.api.protection import LIMITS

    path = "/api/v1/plans"
    monkeypatch.setitem(LIMITS, path, 1)
    headers = {**csrf(login(client)), "Idempotency-Key": str(uuid.uuid4())}
    payload = {"preview_id": str(uuid.uuid4()), "base_version": 0, "note": ""}
    assert client.post(path, headers=headers, json=payload).status_code == 404
    assert client.post(path, headers=headers, json=payload).status_code == 429


def test_expired_session(client):
    from datetime import UTC, datetime, timedelta

    from sqlalchemy import select

    from app.api.routes import app
    from app.infrastructure.entities import SessionEntity

    login(client)
    with app.state.test_session.begin() as db:
        db.scalar(select(SessionEntity)).expires_at = datetime.now(UTC) - timedelta(seconds=1)
    assert client.get("/api/v1/auth/me").status_code == 401


def test_error_redaction(client, caplog):
    from fastapi.testclient import TestClient

    from app.api.routes import app, get_db

    def unavailable():
        raise RuntimeError("PRIVATE_TEST_MARKER")

    original = app.dependency_overrides[get_db]
    try:
        app.dependency_overrides[get_db] = unavailable
        with TestClient(app, raise_server_exceptions=False) as http:
            response = http.get("/api/v1/auth/me")
        assert response.status_code == 500
        assert response.headers["Cache-Control"] == "no-store"
        assert response.json()["error"]["request_id"] == response.headers["X-Request-ID"]
        assert "PRIVATE_TEST_MARKER" not in response.text + caplog.text
    finally:
        app.dependency_overrides[get_db] = original
