from app.infrastructure.entities import Dataset, PlanEntity, PreviewEntity, Workspace
from tests.conftest import csrf, login


def test_isolated_practice(client):
    path = "/api/v1/training/calculate"
    origin = {"Origin": "http://testserver"}
    assert client.post(path, headers=origin, json={"qty": 600}).status_code == 401
    headers = csrf(login(client, "viewer"))
    assert client.post(path, headers=origin, json={"qty": 600}).status_code == 403
    for invalid in [{"qty": 119}, {"qty": 1201}, {"qty": 600, "dataset_id": "work"}]:
        assert client.post(path, headers=headers, json=invalid).status_code == 422
    for qty in (120, 600, 1200):
        response = client.post(path, headers=headers, json={"qty": qty})
        assert response.status_code == 200
        data = response.json()
        assert "preview_id" not in data
        assert data["needs"][0]["scheduled_pcs"] == qty - 60
        assert sum(job["qty"] for job in data["jobs"]) == qty - 60
    with client.app.state.test_session() as db:
        for model in (Dataset, PlanEntity, PreviewEntity, Workspace):
            assert db.query(model).count() == 0
