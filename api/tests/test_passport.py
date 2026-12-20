"""Контрольные проверки разделов 6 и 9 паспорта БИОНИКС."""

import pytest

from app.domain.models import PreviewRequest
from app.domain.planner import calculate
from app.services.importer import parse_workbook


@pytest.fixture
def baseline(workbook_bytes):
    inputs, _ = parse_workbook(workbook_bytes)
    req = PreviewRequest.model_validate(
        {
            "dataset_id": "test",
            "base_version": 0,
            "start_date": "2026-12-10",
            "days": 9,
            "as_of": "2026-12-10T07:30:00+03:00",
            "changes": [],
        }
    )
    return inputs, req


@pytest.mark.parametrize(
    ("sku_id", "field", "value"),
    [
        ("SKU-012", "crew_rule", "3 ж"),
        ("SKU-009", "crew_rule", "2 м"),
        ("SKU-004", "requires_scan", None),
    ],
)
def test_invalid_production_rules(baseline, sku_id, field, value):
    inputs, req = baseline
    sku = next(s for s in inputs.skus if s.sku == sku_id)
    setattr(sku, field, value)
    oid = next(o.order_id for o in inputs.orders if o.sku == sku_id)
    result = calculate(inputs, req)
    assert not any(j.order_id == oid for j in result.jobs)
    assert any(c.order_id == oid and c.severity == "blocking" for c in result.conflicts)


def test_control_orders_without_edits(baseline):
    inputs, req = baseline
    result = calculate(inputs, req)
    rush = next(n for n in result.needs if n.order_id == "ORD-109")
    assert (rush.allocated_pcs, rush.produce_pcs, rush.scheduled_pcs) == (336, 126, 126)
    assert (rush.pallets, rush.runtime_min, rush.film_kg, rush.film_left_kg) == (0.5, 10.5, 2.268, 274.732)
    assert {j.machine_id for j in result.jobs if j.order_id == "ORD-109"} == {"Ст1"}
    split = [j for j in result.jobs if j.order_id == "ORD-113"]
    assert {j.machine_id for j in split} == {"Ст2", "Ст7"}
    assert sum(j.qty for j in split) == 4992
