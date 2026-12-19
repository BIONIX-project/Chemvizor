from datetime import date
from pathlib import Path

from app.domain.models import PreviewRequest
from app.domain.planner import calculate
from app.services.importer import ImportFailure, parse_workbook


def test_demo_import_and_ord109_example():
    workbook = Path(__file__).resolve().parents[2] / "BIONIX-demo.xlsx"
    inputs, _ = parse_workbook(workbook.read_bytes())
    assert (len(inputs.skus), len(inputs.orders), len(inputs.teams)) == (22, 15, 7)
    payload = inputs.model_dump(mode="json")
    payload["skus"] = [sku for sku in payload["skus"] if sku["sku"] == "SKU-009"]
    payload["orders"] = []
    payload["stocks"] = []
    payload["machines"] = [
        machine for machine in payload["machines"] if machine["machine_id"] in {"Ст1", "Ст5"}
    ]
    payload["teams"] = [
        {
            "team_id": "pe1",
            "area": "Полиэтилен",
            "shift": "1 смена",
            "men": 2,
            "women": 1,
            "absent_men": 0,
            "absent_women": 0,
            "transfer_rule": "",
        }
    ]
    payload["orders"].append(
        {
            "order_id": "ORD-109",
            "sku": "SKU-009",
            "customer": "Клиент_5",
            "priority": "wholesale",
            "ship_date": date(2026, 12, 12),
            "truck_confirmed": None,
            "qty": 462,
            "cancelled": False,
            "comment": "",
        }
    )
    payload["stocks"].append({"sku": "SKU-009", "finished_pcs": 336, "film_kg": 277})
    from app.domain.models import Inputs

    inputs = Inputs.model_validate(payload)
    request = PreviewRequest(
        dataset_id="demo",
        base_version=0,
        start_date="2026-12-10",
        days=3,
        as_of="2026-12-10T07:30:00+03:00",
        changes=[],
    )
    result = calculate(inputs, request)
    need = next(item for item in result.needs if item.order_id == "ORD-109")
    assert (need.allocated_pcs, need.produce_pcs, need.pallets, need.runtime_min) == (336, 126, 0.5, 10.5)
    assert (need.film_kg, need.film_left_kg, need.scheduled_pcs, need.unplanned_pcs) == (
        2.268,
        274.732,
        126,
        0,
    )
    assert result.staff[0].required.men == 2
    assert (result.jobs[0].end - result.jobs[0].start).total_seconds() == 630
    assert result.staff[0].required.women == 1
    assert result.status == "feasible"


def test_second_shift_absence():
    workbook = Path(__file__).resolve().parents[2] / "BIONIX-demo.xlsx"
    inputs, _ = parse_workbook(workbook.read_bytes())
    data = inputs.model_dump(mode="json")
    data["skus"] = [item for item in data["skus"] if item["sku"] == "SKU-009"]
    data["orders"] = [
        {
            "order_id": "ORD-109",
            "sku": "SKU-009",
            "customer": "Test",
            "priority": "wholesale",
            "ship_date": "2026-12-12",
            "truck_confirmed": None,
            "qty": 462,
            "cancelled": False,
            "comment": "",
        }
    ]
    data["stocks"] = [{"sku": "SKU-009", "finished_pcs": 336, "film_kg": 277}]
    data["machines"] = [machine for machine in data["machines"] if machine["machine_id"] in {"Ст1", "Ст5"}]
    source_team = next(team for team in data["teams"] if team["team_id"] == "team-Полиэтилен-3")
    data["teams"] = [
        {
            **source_team,
            "shift": "2",
            "absent_men": 0,
            "absent_women": 0,
        }
    ]
    from app.domain.models import Inputs

    request = PreviewRequest(
        dataset_id="demo",
        base_version=0,
        start_date="2026-12-10",
        days=3,
        as_of="2026-12-10T15:45:00+03:00",
        changes=[],
    )
    data["absences"] = [
        {"team_id": source_team["team_id"], "date": "2026-12-10", "absent_men": 2, "absent_women": 0}
    ]
    inputs_with_shift = Inputs.model_validate(data)
    result = calculate(inputs_with_shift, request)
    staff = next(item for item in result.staff if item.area == "Полиэтилен" and item.shift == "2")
    assert (staff.own.men, staff.own.women) == (0, 3)
    assert staff.hired.men == 0 and result.hires == []
    assert staff.missing.men == 0


def test_reject_non_xlsx():
    try:
        parse_workbook(b"not an xlsx")
    except ImportFailure as error:
        assert error.status == 415
    else:
        raise AssertionError("invalid file accepted")


def test_all_scheduled_machine_intervals_are_disjoint():
    workbook = Path(__file__).resolve().parents[2] / "BIONIX-demo.xlsx"
    inputs, _ = parse_workbook(workbook.read_bytes())
    request = PreviewRequest(
        dataset_id="demo",
        base_version=0,
        start_date="2026-12-10",
        days=9,
        as_of="2026-12-10T07:30:00+03:00",
        changes=[],
    )
    result = calculate(inputs, request)
    for index, first in enumerate(result.jobs):
        for second in result.jobs[index + 1 :]:
            assert (
                first.machine_id != second.machine_id
                or first.end <= second.start
                or second.end <= first.start
            )


def test_live_locks_and_outages(workbook_bytes):
    from app.domain.models import Lock, Outage

    inputs, _ = parse_workbook(workbook_bytes)
    request = PreviewRequest(
        dataset_id="demo",
        base_version=0,
        start_date="2026-12-10",
        days=7,
        as_of="2026-12-10T07:30:00+03:00",
        changes=[],
    )
    original = calculate(inputs, request)
    assert original.jobs and all(j.start.utcoffset() is not None for j in original.jobs)
    slots = [Lock.model_validate(j.model_dump(include=set(Lock.model_fields))) for j in original.jobs[:2]]
    inputs.locks = slots
    pinned = calculate(inputs, request)
    assert sum(j.locked for j in pinned.jobs) == 2
    for need in pinned.needs:
        assert sum(j.qty for j in pinned.jobs if j.order_id == need.order_id) == need.scheduled_pcs
        assert need.scheduled_pcs + need.unplanned_pcs == need.produce_pcs
    slot = slots[0]
    inputs.outages = [Outage(machine_id=slot.machine_id, start=slot.start, end=slot.end, reason="ТО")]
    result = calculate(inputs, request)
    assert any(c.code == "LOCK_CONFLICT" for c in result.conflicts)
    assert not any(
        j.machine_id == slot.machine_id and j.start < slot.end and j.end > slot.start for j in result.jobs
    )
