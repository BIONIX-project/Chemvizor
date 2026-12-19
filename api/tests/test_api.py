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


def test_viewer_cannot_import(client, workbook_bytes):
    login(client, "viewer")
    response = client.post(
        "/api/v1/imports",
        headers={
            "Origin": "http://testserver",
            "X-CSRF-Token": "not-a-csrf-token",
            "Idempotency-Key": str(uuid.uuid4()),
        },
        files={"file": ("demo.xlsx", workbook_bytes)},
    )
    assert response.status_code == 403


def test_csrf_and_origin_required(client):
    login(client)
    response = client.post(
        "/api/v1/auth/logout", headers={"Origin": "https://attacker.invalid", "X-CSRF-Token": "invalid"}
    )
    assert response.status_code == 403
