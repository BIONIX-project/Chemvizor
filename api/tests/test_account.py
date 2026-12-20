from datetime import UTC, datetime, timedelta

import pyotp
from sqlalchemy import select

from app.api.routes import app
from app.infrastructure.entities import SecondFactor, SessionEntity
from tests.conftest import csrf, login

AUTH = "/api/v1/auth/"
PASSWORD = {"password": "Test-password-1234"}


def test_second_factor(client):
    user = login(client)
    headers = csrf(user)

    def send(path, body):
        return client.post(AUTH + path, headers=headers, json=body)

    assert send("totp/setup", {"password": "wrong"}).status_code == 401
    result = send("totp/setup", PASSWORD)
    key = result.json()["secret"]
    assert not client.get(AUTH + "status").json()["totp"]
    otp = pyotp.TOTP(key)
    code = otp.now()
    codes = send("totp/confirm", {"code": code}).json()["codes"]
    assert len(set(codes)) == 5
    with app.state.test_session() as db:
        factor = db.get(SecondFactor, user["user"]["id"])
        assert key not in factor.encrypted and all(x not in factor.recovery for x in codes)
    assert send("totp/setup", PASSWORD).status_code == 409
    assert send("logout", {}).status_code == 204

    def sign(code=None):
        data = {"login": "planner", **PASSWORD, "code": code}
        return client.post(AUTH + "login", headers={"Origin": "http://testserver"}, json=data)

    assert sign().json()["error"]["code"] == "TOTP_REQUIRED"
    assert sign(code).status_code == 401
    assert client.get(AUTH + "me").status_code == 401
    session = sign(codes[0])
    assert session.status_code == 200
    headers = csrf(session.json())
    assert send("totp/disable", {**PASSWORD, "code": codes[0]}).status_code == 401
    assert send("totp/disable", {**PASSWORD, "code": codes[1]}).status_code == 204
    assert not client.get(AUTH + "status").json()["totp"]
    assert sign().status_code == 200


def test_sessions_scope(client):
    one = login(client)
    client.cookies.clear()
    two = login(client)
    client.cookies.clear()
    viewer = login(client, "viewer")
    assert len(client.get(AUTH + "sessions").json()) == 1

    def revoke(actor, target):
        return client.post(
            AUTH + "sessions/revoke", headers=csrf(actor), json={"session_id": target["session_id"]}
        )

    assert revoke(viewer, one).status_code == 404
    assert revoke(viewer, viewer).status_code == 409
    client.cookies.clear()
    three = login(client)
    sessions = client.get(AUTH + "sessions").json()
    assert sum(s["current"] for s in sessions) == 1 and len(sessions) == 3
    assert revoke(three, two).status_code == 204
    assert revoke(three, two).status_code == 404
    assert len(client.get(AUTH + "sessions").json()) == 2


def test_lock_deadline_and_draft(client):
    user = login(client)
    headers = csrf(user)
    draft = "/api/v1/intake/draft"
    assert client.post(draft, headers=headers, json={"version": 0, "content": "pending"}).status_code == 200
    assert client.post(AUTH + "activity", headers=headers).status_code == 200
    with app.state.test_session.begin() as db:
        db.scalar(select(SessionEntity)).last_active = datetime.now(UTC) - timedelta(hours=2)
    assert client.get(AUTH + "status").json()["remaining"] == 0
    assert client.get(draft).status_code == 423
    assert client.post(AUTH + "activity", headers=headers).status_code == 423
    assert client.post(AUTH + "unlock", headers=headers, json={"password": "bad"}).status_code == 401
    assert client.post(AUTH + "unlock", headers=headers, json=PASSWORD).status_code == 200
    assert client.get(draft).json()["content"] == "pending"
    assert client.post(AUTH + "lock", headers=headers).status_code == 204
    assert client.get(AUTH + "sessions").status_code == 423
    assert client.post(AUTH + "logout", headers=headers).status_code == 204
