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
        as_of="2026-12-10T07:30:00+03:00",
        changes=[],
    )
    return inputs, request


def test_headers_formulas_and_totals(workbook_bytes):
    book = load_workbook(BytesIO(workbook_bytes))
    for sheet in book:
        if sheet.title not in {"Штат_и_ограничения", "Заказы_и_остатки", "Справочник_позиций"}:
            continue
        if sheet.cell(1, 1).value in {"Код_SKU", "ID_Заказа", "Участок"}:
            sheet.insert_rows(1, 3)
        sheet.cell(4, sheet.max_column + 1, "Итог")
        sheet.cell(5, sheet.max_column, "=1+1")
    book["Заказы_и_остатки"].append(["ИТОГО"])
    book["Штат_и_ограничения"].append(["Справочная информация", "8 часов"])
    buf = BytesIO()
    book.save(buf)
    i, _ = parse_workbook(buf.getvalue())
    assert (len(i.skus), len(i.orders), len(i.teams)) == (22, 15, 7)
    sheet = book["Штат_и_ограничения"]
    index = next(row[0].row for row in sheet if row[0].value == "Участок")
    sheet.cell(index + 1, 3, "=1+1")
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


def configure_tablets(i, r):
    """Тестовая производительность подготовки, не заводская норма."""
    i.supplies = [
        Supply(
            sku="SKU-021",
            kind="box",
            available_pcs=0,
            per_unit=1,
            ready_at=None,
            prep_per_hour=300,
            prep_men=1,
            prep_women=2,
        ),
        Supply(
            sku="SKU-021", kind="tablet", available_pcs=0, per_unit=60, ready_at=None, press_sku="SKU-020"
        ),
    ]
    r.start_date -= timedelta(days=1)
    r.as_of -= timedelta(days=1)


def test_tablet_sequence_and_recalculation(scenario):
    i, r = scenario
    configure_tablets(i, r)
    result = calculate(i, r)
    parts = {j.operation: j for j in result.jobs if j.order_id == "ORD-102"}
    assert parts["prep"].qty == 384 and parts["press"].qty == 23040
    assert parts["press"].end <= parts["production"].start
    assert parts["prep"].start.date() + timedelta(days=1) == parts["production"].start.date()
    assert next(n for n in result.needs if n.order_id == "ORD-102").scheduled_pcs == 384
    r.as_of = r.as_of.replace(hour=11)
    replay = calculate(i, r, result)
    assert next(
        j.start.date() for j in replay.jobs if j.order_id == "ORD-102" and j.operation == "production"
    ) == r.start_date + timedelta(days=1)
    assert sum(j.qty for j in replay.jobs if j.operation == "press") == 23040
    assert sum(j.qty for j in replay.jobs if j.operation == "prep") == 384


def test_prep_cutoff(scenario):
    i, r = scenario
    configure_tablets(i, r)
    r.as_of = r.as_of.replace(hour=9, minute=0)
    plan = calculate(i, r)
    assert any(c.code == "PREP_LATE" for c in plan.conflicts)
    assert not any(j.order_id == "ORD-102" for j in plan.jobs)


def test_shift_overlap(scenario):
    from app.domain.models import Hire, People
    from app.domain.operations import combine_hires

    i, r = scenario
    start = r.as_of.replace(hour=8, minute=0)
    hires = [
        Hire(
            area="Полиэтилен",
            start=start + timedelta(hours=h),
            end=start + timedelta(hours=h + 8),
            people=People(men=1, women=1),
            hours=8,
        )
        for h in (0, 8)
    ]
    job = next(j for j in calculate(i, r).jobs if j.area == "Полиэтилен")
    job.start = start + timedelta(hours=8)
    job.end = start + timedelta(hours=12)
    combined = combine_hires(hires, [job])
    assert len(combined) == 1 and combined[0].hours == 12 and combined[0].end.hour == 20
    job.end += timedelta(seconds=1)
    assert [h.hours for h in combine_hires(hires, [job])] == [8, 8]


def test_frozen_intervals(scenario):
    i, r = scenario
    old = calculate(i, r)
    r.as_of = r.as_of.replace(hour=15, minute=45)
    new = calculate(i, r, old)
    assert [j for j in old.jobs if j.start < r.as_of] == [j for j in new.jobs if j.start < r.as_of]
    next(o for o in i.orders if o.order_id == old.jobs[0].order_id).cancelled = True
    with pytest.raises(ValueError, match="Начатый заказ"):
        calculate(i, r, old)


def test_hire_refusal(scenario):
    i, r = scenario
    next(o for o in i.orders if o.order_id == "ORD-113").qty = 16000
    team = next(t for t in i.teams if t.area == "Полиэтилен" and t.shift == "2")
    i.absences = [
        Absence(team_id=team.team_id, date=r.start_date, absent_men=2, absent_women=0, hire_men_cap=0)
    ]
    plan = calculate(i, r)
    row = next(t for t in plan.staff if t.area == team.area and t.shift == "2")
    assert row.missing.men == 2 and row.hired.men == 0
    assert any(c.code == "HIRE_LIMIT" for c in plan.conflicts)


def test_slow_batch(scenario):
    i, r = scenario
    order = next(o for o in i.orders if o.order_id == "ORD-109")
    order.rate_cap = 6
    need = next(n for n in calculate(i, r).needs if n.order_id == order.order_id)
    assert need.runtime_min == 21 and need.produce_pcs == 126


def test_reordered_columns(workbook_bytes):
    book = load_workbook(BytesIO(workbook_bytes))
    for name in ("Справочник_позиций", "Заказы_и_остатки", "Штат_и_ограничения"):
        sheet = book[name]
        start = next(row[0].row for row in sheet if row[0].value in {"Код_SKU", "ID_Заказа", "Участок"})
        for row in list(sheet.iter_rows(min_row=start)):
            if row[0].value == "ИТОГО" or not row[0].value:
                break
            row[0].value, row[1].value = row[1].value, row[0].value
    buf = BytesIO()
    book.save(buf)
    assert parse_workbook(buf.getvalue())[0] == parse_workbook(workbook_bytes)[0]


def test_shared_inventory_cancellation(scenario):
    i, r = scenario
    original = next(o for o in i.orders if o.order_id == "ORD-109")
    original.qty = 220
    second = original.model_copy(update={"order_id": "REPEAT"})
    i.orders.append(second)
    needs = calculate(i, r).needs
    assert sum(n.allocated_pcs for n in needs if n.order_id in {"ORD-109", "REPEAT"}) == 336
    original.cancelled = True
    assert next(n for n in calculate(i, r).needs if n.order_id == "REPEAT").allocated_pcs == 220


@pytest.mark.parametrize(
    ("sheet", "header", "value"),
    [
        ("Заказы_и_остатки", "Код_SKU", "UNKNOWN-SKU"),
        ("Заказы_и_остатки", "ID_Заказа", "ORD-101"),
        ("Справочник_позиций", "Скорость_уп_мин", 0),
    ],
)
def test_bad_row_coordinates(workbook_bytes, sheet, header, value):
    from openpyxl.utils import get_column_letter

    book = load_workbook(BytesIO(workbook_bytes))
    table = book[sheet]
    cell = next(c for row in table for c in row if c.value == header)
    target = cell.row + (2 if header == "ID_Заказа" else 1)
    table.cell(target, cell.column, value)
    buf = BytesIO()
    book.save(buf)
    with pytest.raises(ImportFailure) as error:
        parse_workbook(buf.getvalue())
    assert any(
        issue["sheet"] == sheet
        and issue["row"] == target
        and issue["column"] == get_column_letter(cell.column)
        for issue in error.value.issues
    )
