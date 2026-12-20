from io import BytesIO

from openpyxl import Workbook

from tests.conftest import csrf, login


def test_order_only(client):
    headers = csrf(login(client))
    url = "/api/v1/"
    c = client.get(url + "catalog").json()
    assert len(c["inputs"]["skus"]) == 22
    assert not any(c["inputs"][k] for k in ("orders", "stocks", "absences", "outages", "locks"))
    book = Workbook()
    book.active.append(["SKU", "Количество", "Покупатель", "Дата отгрузки"])
    book.active.append(["SKU-001", 120, "test", "12.12.2026"])
    stream = BytesIO()
    book.save(stream)
    r = client.post(url + "intake/analyze", headers=headers, files={"file": ("test.xlsx", stream.getvalue())})
    line = r.json()["lines"][0]
    assert line["sku"] == "SKU-001" and line["due"] == "2026-12-12"
    c["inputs"]["closed_days"] = ["2026-12-11"]
    c["inputs"]["stocks"] = [{"sku": "SKU-001", "finished_pcs": 0, "film_kg": 200}]
    assert client.post(url + "catalog", headers=headers, json=c).status_code == 200
    assert client.post(url + "catalog", headers=headers, json=c).status_code == 409
    assert len(client.get(url + "catalog/history").json()) == 2
    data = {
        "version": 1,
        "name": "test",
        "even": True,
        "orders": [
            {
                "order_id": "M1",
                "period_start": "2026-12-10",
                "ship_date": line["due"],
                "qty": 120,
                "customer": "test",
                "priority": "stock",
                "sku": line["sku"],
                "truck_confirmed": None,
                "cancelled": False,
                "comment": "",
            }
        ],
    }
    result = client.post(url + "intake/create", headers=headers, json=data).json()
    assert result["counts"]["orders"] == 2
    assert client.post(url + "intake/create", headers=headers, json=data).json() == result
    for goal in ("output", "labor", "deadline"):
        response = client.post(
            url + "plans/preview",
            headers=headers,
            json={
                "dataset_id": result["dataset_id"],
                "base_version": 0,
                "start_date": "2026-12-10",
                "days": 3,
                "as_of": "2026-12-10T07:30:00+03:00",
                "changes": [],
                "strategy": goal,
            },
        )
        jobs = response.json()["result"]["jobs"]
        assert sum(j["qty"] for j in jobs) == 120
        assert {j["start"][:10] for j in jobs} == {"2026-12-10", "2026-12-12"}
    assert client.get(url + "plans", params={"dataset_id": result["dataset_id"]}).json()["items"] == []


def test_draft_conflict(client):
    h = csrf(login(client))
    body = {"version": 0, "content": "{}"}
    assert client.post("/api/v1/intake/draft", headers=h, json=body).status_code == 200
    assert client.post("/api/v1/intake/draft", headers=h, json=body).status_code == 409


def test_viewer(client):
    h = csrf(login(client, "viewer"))
    assert client.get("/api/v1/intake/draft", headers=h).status_code == 403
    assert (
        client.post("/api/v1/catalog", headers=h, json=client.get("/api/v1/catalog").json()).status_code
        == 403
    )
