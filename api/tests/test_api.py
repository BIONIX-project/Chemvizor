import uuid
from io import BytesIO

from openpyxl import load_workbook

from tests.conftest import csrf, login


def test_auth_import_preview_save_history_export(client, workbook_bytes):
    session = login(client)
    headers = csrf(session)
    imported = client.post(
        "/api/v1/imports",
        headers={**headers, "Idempotency-Key": str(uuid.uuid4())},
        files={
            "file": (
                "demo.xlsx",
                workbook_bytes,
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            )
        },
    )
    assert imported.status_code == 201, imported.text
    dataset_id = imported.json()["dataset_id"]
    assert imported.json()["counts"] == {"skus": 22, "orders": 15, "teams": 7}
    order = client.get(f"/api/v1/imports/{dataset_id}").json()["inputs"]["orders"][0]
    order["comment"] = "=1+1"
    sample = client.post(
        "/api/v1/plans/preview",
        headers=headers,
        json={
            "dataset_id": dataset_id,
            "base_version": 0,
            "start_date": "2026-12-10",
            "days": 9,
            "as_of": "2026-12-10T07:30:00+03:00",
            "changes": [{"op": "put_order", "value": order}],
        },
    )
    assert sample.status_code == 200, sample.text
    preview = sample.json()
    key = str(uuid.uuid4())
    saved = client.post(
        "/api/v1/plans",
        headers={**headers, "Idempotency-Key": key},
        json={"preview_id": preview["preview_id"], "base_version": 0, "note": "test"},
    )
    assert saved.status_code == 201, saved.text
    plan = saved.json()
    conflict = client.post(
        "/api/v1/plans",
        headers={**headers, "Idempotency-Key": key},
        json={"preview_id": preview["preview_id"], "base_version": 0, "note": "изменено"},
    )
    assert conflict.status_code == 409 and conflict.json()["error"]["code"] == "IDEMPOTENCY_CONFLICT"
    assert client.get(f"/api/v1/plans/{plan['plan_id']}").status_code == 200
    assert (
        client.get(f"/api/v1/plans/{plan['plan_id']}/export")
        .headers["content-type"]
        .startswith("application/vnd.openxmlformats-officedocument")
    )
    report = client.get(f"/api/v1/plans/{plan['plan_id']}/export")
    book = load_workbook(BytesIO(report.content))
    assert book.sheetnames == ["Заказы", "Смены", "Персонал", "Конфликты"]
    assert all(sheet["C1"].value == plan["result"]["status"] for sheet in book)
    assert sum(row[7].value for row in book["Смены"].iter_rows(min_row=3)) == sum(
        item["scheduled_pcs"] for item in plan["result"]["needs"]
    )
    assert any(c.value == "=1+1" for row in book["Заказы"] for c in row)
    assert all(c.data_type != "f" for sheet in book for row in sheet for c in row)
    replay = client.post(
        "/api/v1/plans",
        headers={**headers, "Idempotency-Key": key},
        json={"preview_id": preview["preview_id"], "base_version": 0, "note": "test"},
    )
    assert replay.status_code == 201
    assert client.get(f"/api/v1/plans?dataset_id={dataset_id}").json()["items"][0]["version"] == 1
    exports = client.get("/api/v1/auth/exports").json()
    assert len(exports) == 2
    assert all(
        x["employee"] == "planner" and x["version"] == 1 and x["plan_id"] == plan["plan_id"] for x in exports
    )
    assert client.get("/api/v1/auth/exports", params={"before": exports[0]["event_id"]}).json() == exports[1:]
    login(client, "viewer")
    assert client.get("/api/v1/auth/exports").json() == []


def test_viewer_cannot_import(client, workbook_bytes):
    login(client, "viewer")
    response = client.post(
        "/api/v1/imports",
        headers={
            "Origin": "http://testserver",
            "X-CSRF-Token": "not-a-csrf-token",
            "Idempotency-Key": str(uuid.uuid4()),
        },
        files={
            "file": (
                "demo.xlsx",
                workbook_bytes,
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            )
        },
    )
    assert response.status_code == 403


def test_csrf_and_origin_required(client):
    login(client)
    response = client.post(
        "/api/v1/auth/logout", headers={"Origin": "https://attacker.invalid", "X-CSRF-Token": "invalid"}
    )
    assert response.status_code == 403


def test_login_limit(client):
    from app.api.routes import LOGIN_ATTEMPTS

    for _ in range(LOGIN_ATTEMPTS + 1):
        response = client.post(
            "/api/v1/auth/login",
            json={"login": str(id(client)), "password": "invalid"},
            headers={"Origin": "http://testserver"},
        )
    assert response.status_code == 429 and int(response.headers["Retry-After"]) > 0


def test_preview_ownership_expiry_and_stale_version(client, workbook_bytes):
    from datetime import UTC, datetime, timedelta

    from app.api.routes import app
    from app.infrastructure.entities import PreviewEntity

    headers = csrf(login(client))
    dataset = client.post(
        "/api/v1/imports",
        headers={**headers, "Idempotency-Key": str(uuid.uuid4())},
        files={
            "file": (
                "test.xlsx",
                workbook_bytes,
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            )
        },
    ).json()
    payload = {
        "dataset_id": dataset["dataset_id"],
        "base_version": 0,
        "start_date": "2026-12-10",
        "days": 7,
        "as_of": "2026-12-10T07:30:00+03:00",
        "changes": [],
    }

    def preview():
        return client.post("/api/v1/plans/preview", headers=headers, json=payload).json()["preview_id"]

    def save(pid):
        return client.post(
            "/api/v1/plans",
            headers={**headers, "Idempotency-Key": str(uuid.uuid4())},
            json={"preview_id": pid, "base_version": 0, "note": ""},
        )

    foreign, expired, first, second = [preview() for _ in range(4)]
    with app.state.test_session() as db:
        db.get(PreviewEntity, foreign).user_id = str(uuid.uuid4())
        db.get(PreviewEntity, expired).expires_at = datetime.now(UTC) - timedelta(seconds=1)
        db.commit()
    assert save(foreign).status_code == 403
    assert save(expired).status_code == 410
    assert save(first).status_code == 201
    assert save(second).status_code == 409


def test_monthly_preview_is_separate(client):
    from openpyxl import Workbook

    headers = csrf(login(client))
    book = Workbook()
    sheet = book.active
    sheet.title = "массив"
    sheet.append(["Покупатель", "Номенклатура", "План янв, шт", "План фев, шт", "Цена"])
    sheet.append(["Клиент", "Товар", "=10*5", "=C2*1.5", 987654])

    def upload():
        buf = BytesIO()
        book.save(buf)
        return client.post(
            "/api/v1/imports",
            headers={**headers, "Idempotency-Key": str(uuid.uuid4())},
            files={
                "file": (
                    "month.xlsx",
                    buf.getvalue(),
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                )
            },
        )

    response = upload()
    assert response.status_code == 200
    assert [row["qty"] for row in response.json()["lines"]] == [50, 75]
    assert "987654" not in response.text
    sheet["D2"] = "=SUM(A1:C2)"
    assert upload().status_code == 422
    assert client.get("/api/v1/imports").json()["items"] == []
