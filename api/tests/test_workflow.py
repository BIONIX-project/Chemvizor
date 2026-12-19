from datetime import timedelta
from io import BytesIO

import pytest
from openpyxl import load_workbook

from app.domain.models import Absence, PreviewRequest, Supply
from app.domain.planner import calculate
from app.services.importer import ImportFailure, parse_workbook


@pytest.fixture
def scenario(workbook_bytes):
    inputs, _ = parse_workbook(workbook_bytes)
    request = PreviewRequest(
        dataset_id="test",
        base_version=0,
        start_date="2026-12-10",
        days=9,
        as_of="2026-12-10T15:45:00+03:00",
        changes=[],
    )
    return inputs, request


def test_headers_formulas_and_totals(workbook_bytes):
    book = load_workbook(BytesIO(workbook_bytes))
    for sheet in book:
        sheet.insert_rows(1, 3)
        sheet.cell(4, sheet.max_column + 1, "Итог")
        sheet.cell(5, sheet.max_column, "=1+1")
    book.worksheets[1].append(["ИТОГО"])
    book.worksheets[2].append(["Справочная информация", "8 часов"])
    buf = BytesIO()
    book.save(buf)
    i, _ = parse_workbook(buf.getvalue())
    assert (len(i.skus), len(i.orders), len(i.teams)) == (22, 15, 7)
    book.worksheets[2]["C5"] = "=1+1"
    bad = BytesIO()
    book.save(bad)
    with pytest.raises(ImportFailure):
        parse_workbook(bad.getvalue())


def test_overload_absence_and_shift_limit(scenario):
    i, r = scenario
    order = next(o for o in i.orders if o.order_id == "ORD-113")
    order.qty = 16000
    team = next(t for t in i.teams if t.area == "Полиэтилен" and t.shift == "2")
    i.absences = [Absence(team_id=team.team_id, date=r.start_date, absent_men=2, absent_women=0)]
    plan = calculate(i, r)
    lines = {j.machine_id for j in plan.jobs if j.order_id == order.order_id and j.shift == "1"}
    assert lines == {"Ст2", "Ст7"}
    row = next(t for t in plan.staff if t.area == team.area and t.shift == "2")
    assert row.own.men == 0 and row.hired.men == 2
    assert row.own.women == 3 and row.hired.women == 0
    assert len({(h.area, h.start) for h in plan.hires}) == len(plan.hires)
    for h in plan.hires:
        assert h.end - h.start == timedelta(hours=h.hours)
        assert (
            sum(t.people.men + t.people.women for t in plan.hires if t.start == h.start)
            <= i.settings.hire_limit
        )
    assert plan.transfers
    for t in plan.staff:
        assert t.outgoing.men <= max(0, t.own.men - t.required.men)
        assert t.outgoing.women <= max(0, t.own.women - t.required.women)


def test_supply_quantity_and_ready_time(scenario):
    i, r = scenario
    order = next(o for o in i.orders if o.order_id == "ORD-104")
    assert not any(j.order_id == order.order_id for j in calculate(i, r).jobs)
    ready = r.as_of.replace(hour=11, minute=30)
    i.supplies = [
        Supply(sku=order.sku, kind=k, available_pcs=n, per_unit=1, ready_at=ready)
        for k, n in (("jar", 30), ("lid", 20))
    ]
    jobs = [j for j in calculate(i, r).jobs if j.order_id == order.order_id]
    assert sum(j.qty for j in jobs) == 20 and all(j.start >= ready for j in jobs)


def test_big_bag_only_on_shipping_date(scenario):
    i, r = scenario
    order = next(o for o in i.orders if o.order_id == "ORD-111")
    order.comment = "Основа, гранулы и отдушка"
    jobs = [j for j in calculate(i, r).jobs if j.order_id == order.order_id]
    assert jobs and all(j.start.date() == order.ship_date for j in jobs)
