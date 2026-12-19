import math
import re
from datetime import datetime, timedelta
from decimal import ROUND_FLOOR, Decimal
from itertools import pairwise
from zoneinfo import ZoneInfo

from app.domain.models import (
    Conflict,
    Difference,
    Hire,
    Inputs,
    Job,
    Need,
    People,
    PreviewRequest,
    Result,
    Staff,
)

RULES_VERSION = "1.1.0"
ZONE = ZoneInfo("Europe/Volgograd")


def _shift_id(value: str) -> str:
    match = re.search(r"\d+", value)
    return match.group() if match else value


def apply_changes(inputs: Inputs, operations: list[dict]) -> Inputs:
    data = inputs.model_dump(mode="json")
    seen: set[tuple] = set()
    list_ops = {"set_locks": "locks", "set_outages": "outages"}
    keyed = {
        "put_order": ("orders", "order_id"),
        "put_stock": ("stocks", "sku"),
        "put_absence": ("absences", "team_id", "date"),
        "put_supply": ("supplies", "sku", "kind"),
    }
    for change in operations:
        op, value = change["op"], change["value"]
        if op in list_ops or op == "set_settings":
            if (op,) in seen:
                raise ValueError(f"Повтор изменения {op}")
            seen.add((op,))
        if op in list_ops:
            data[list_ops[op]] = value
            continue
        if op == "set_settings":
            data["settings"] = value
            continue
        if op not in keyed:
            raise ValueError(f"Неизвестная операция {op}")
        collection, *fields = keyed[op]
        records = value if isinstance(value, list) else [value]
        for record in records:
            key = (op, *(record[field] for field in fields))
            if key in seen:
                raise ValueError(f"Повтор изменения {op}: {key}")
            seen.add(key)
            current = data[collection]
            current[:] = [item for item in current if tuple(item[field] for field in fields) != key[1:]]
            current.append(record)
    result = Inputs.model_validate(data)
    sku_ids = {sku.sku for sku in result.skus}
    for order in result.orders:
        if order.sku not in sku_ids:
            raise ValueError(f"Неизвестный SKU {order.sku}")
    machine_ids = {m.machine_id for m in result.machines}
    teams = {t.team_id: t for t in result.teams}
    if any(item.sku not in sku_ids for item in [*result.stocks, *result.supplies]):
        raise ValueError("Неизвестный SKU в остатках или комплектующих")
    for item in result.absences:
        team = teams.get(item.team_id)
        if not team or item.absent_men > team.men or item.absent_women > team.women:
            raise ValueError("Проверьте бригаду и число отсутствующих")
    for item in result.outages:
        if item.machine_id not in machine_ids or item.end <= item.start:
            raise ValueError("Проверьте станок и интервал простоя")
    return result


def job_labels(result: Result) -> dict[str, str]:
    """Порядок частей внутри заказа устойчив к перенумерации чужих заданий."""
    labels = {}
    counts = {}
    for job in sorted(result.jobs, key=lambda j: j.start):
        group = (job.order_id, job.operation, job.machine_id)
        counts[group] = counts.get(group, 0) + 1
        key = f"{job.order_id} · {job.machine_id} · {job.operation} · {counts[group]}"
        mark = " · закреплено" if job.locked else ""
        labels[key] = f"{job.start:%d.%m.%Y %H:%M:%S}–{job.end:%H:%M:%S} · {job.qty} шт.{mark}"
    return labels


def calculate(inputs: Inputs, request: PreviewRequest, previous: Result | None = None) -> Result:
    sku_by_id = {sku.sku: sku for sku in inputs.skus}
    orders = sorted(
        (order for order in inputs.orders if not order.cancelled),
        key=lambda order: (
            {"network": 0, "wholesale": 1, "stock": 2}[order.priority],
            order.ship_date,
            not bool(order.truck_confirmed),
            order.order_id,
        ),
    )
    stock_left = {stock.sku: stock.finished_pcs for stock in inputs.stocks}
    film_left = {stock.sku: stock.film_kg for stock in inputs.stocks}
    jobs: list[Job] = []
    needs: list[Need] = []
    conflicts: list[Conflict] = []
    staff: list[Staff] = []
    hires: list[Hire] = []

    pending = []
    machines = {m.machine_id for m in inputs.machines}
    for order in orders:
        sku = sku_by_id[order.sku]
        allocated = min(order.qty, stock_left.get(sku.sku, 0))
        stock_left[sku.sku] = stock_left.get(sku.sku, 0) - allocated
        produce = order.qty - allocated
        film_required = Decimal(produce) * sku.film_g / Decimal(1000)
        film_available = film_left.get(sku.sku)
        film_capacity = (
            produce
            if not sku.film_g or film_available is None
            else min(
                produce,
                int((film_available * Decimal(1000) / sku.film_g).to_integral_value(rounding=ROUND_FLOOR)),
            )
        )
        if film_available is not None:
            film_left[sku.sku] = max(
                Decimal(0), film_available - Decimal(film_capacity) * sku.film_g / Decimal(1000)
            )
        if film_capacity < produce:
            conflicts.append(
                Conflict(
                    code="MATERIAL_SHORTAGE",
                    severity="blocking",
                    order_id=order.order_id,
                    machine_id=None,
                    area=sku.area,
                    message="Недостаточно плёнки",
                    missing=float(produce - film_capacity),
                    unit="pcs",
                    action="Пополнить запас плёнки",
                )
            )
        if sku.area in {"ЦФГП", "Картон и СТМ", "Пресс таблеток"} or sku.film_g == 0:
            conflicts.append(
                Conflict(
                    code="DATA_MISSING",
                    severity="blocking",
                    order_id=order.order_id,
                    machine_id=None,
                    area=sku.area,
                    message="Не подтверждены технологические зависимости и расходные нормы",
                    missing=None,
                    unit=None,
                    action="Проверить подготовку, комплектность и нормы",
                )
            )

        remaining = film_capacity
        candidates = [sku.primary, *sku.alternatives]
        if sku.requires_scan:
            candidates = [
                machine_id
                for machine_id in candidates
                if any(
                    machine.machine_id == machine_id and machine.scanner is True
                    for machine in inputs.machines
                )
            ]
            if not candidates:
                conflicts.append(
                    Conflict(
                        code="NO_SCANNER",
                        severity="blocking",
                        order_id=order.order_id,
                        machine_id=None,
                        area=sku.area,
                        message="Нет допустимого станка со сканером маркировки",
                        missing=float(remaining),
                        unit="pcs",
                        action="Проверить допуск оборудования",
                    )
                )

        pending.append(
            (
                order,
                sku,
                allocated,
                produce,
                film_required,
                film_left.get(sku.sku),
                remaining,
                [m for m in candidates if m in machines],
            )
        )

    # Сначала резервируем все ручные назначения. Иначе автоматическая партия
    # раннего заказа может занять окно, закреплённое за следующим заказом.
    limits = {
        o.order_id: min(o.ship_date, request.start_date + timedelta(days=request.days - 1)) for o in orders
    }
    capacities = {o.order_id: capacity for o, _, _, _, _, _, capacity, _ in pending}
    allowed = {o.order_id: candidates for o, _, _, _, _, _, _, candidates in pending}
    rates = {o.order_id: sku_by_id[o.sku] for o in orders}
    budget = timedelta(minutes=inputs.settings.useful_min)
    for lock in sorted(inputs.locks, key=lambda item: item.start):
        start, end = lock.start.astimezone(ZONE), lock.end.astimezone(ZONE)
        shift = "1" if start.hour < 16 else "2"
        begin = start.replace(hour=8 if shift == "1" else 16, minute=0, second=0, microsecond=0)
        occupied = [j for j in jobs if j.machine_id == lock.machine_id]
        used = sum(
            (j.end - j.start for j in occupied if begin <= j.start < begin + timedelta(hours=8)), timedelta()
        )
        oid = lock.order_id
        if (
            lock.machine_id not in allowed.get(oid, [])
            or not request.start_date <= start.date() <= limits[oid]
            or not begin <= start < end <= begin + timedelta(hours=8)
            or lock.qty > capacities[oid]
            or used + end - start > budget
            or end - start < timedelta(seconds=math.ceil(lock.qty / rates[oid].rate_per_min * 60))
            or any(
                x.machine_id == lock.machine_id and start < x.end and end > x.start
                for x in [*occupied, *inputs.outages]
            )
        ):
            conflicts.append(
                Conflict(
                    code="LOCK_CONFLICT",
                    severity="blocking",
                    order_id=oid,
                    machine_id=lock.machine_id,
                    area=rates[oid].area if oid in rates else None,
                    message="Закрепление нарушает ограничения станка, времени или объёма",
                    missing=None,
                    unit=None,
                    action="Изменить или снять закрепление",
                )
            )
            continue
        jobs.append(
            Job(
                job_id=f"lock-{len(jobs) + 1}",
                order_id=oid,
                machine_id=lock.machine_id,
                start=start,
                end=end,
                qty=lock.qty,
                area=rates[oid].area,
                shift=shift,
                locked=True,
                operation="production",
            )
        )
        capacities[oid] -= lock.qty

    for order, sku, allocated, produce, film_required, balance, capacity, candidates in pending:
        remaining = capacities[order.order_id]
        scheduled = capacity - remaining
        for machine_id in candidates:
            for day_offset in range(request.days):
                day = request.start_date + timedelta(days=day_offset)
                if day > order.ship_date or not remaining:
                    break
                for shift, start_hour in (("1", 8), ("2", 16)):
                    begin = datetime.combine(day, datetime.min.time(), ZONE).replace(hour=start_hour)
                    until = begin + timedelta(hours=8)
                    occupied = [j for j in jobs if j.machine_id == machine_id and begin <= j.start < until]
                    free = budget - sum((j.end - j.start for j in occupied), timedelta())
                    blocks = sorted(
                        (x.start, x.end)
                        for x in [*occupied, *inputs.outages]
                        if x.machine_id == machine_id and x.start < until and x.end > begin
                    )
                    cursor = begin
                    # Последняя граница даёт окно после последнего простоя.
                    for left, right in [*blocks, (until, until)]:
                        if not remaining or free <= timedelta():
                            break
                        seconds = int(min(free, left - cursor).total_seconds())
                        qty = min(remaining, math.floor(seconds * sku.rate_per_min / 60))
                        if qty > 0:
                            duration = timedelta(seconds=math.ceil(qty / sku.rate_per_min * 60))
                            jobs.append(
                                Job(
                                    job_id=f"job-{len(jobs) + 1}",
                                    order_id=order.order_id,
                                    area=sku.area,
                                    machine_id=machine_id,
                                    shift=shift,
                                    start=cursor,
                                    end=cursor + duration,
                                    qty=qty,
                                    operation="production",
                                    locked=False,
                                )
                            )
                            scheduled += qty
                            remaining -= qty
                            free -= duration
                        cursor = max(cursor, right)
            if not remaining:
                break

        unplanned = produce - scheduled
        if unplanned and not any(
            item.order_id == order.order_id and item.severity == "blocking" for item in conflicts
        ):
            conflicts.append(
                Conflict(
                    code="NO_CAPACITY",
                    severity="blocking",
                    order_id=order.order_id,
                    machine_id=None,
                    area=sku.area,
                    message="Часть заказа не размещена до отгрузки",
                    missing=float(unplanned),
                    unit="pcs",
                    action="Проверить мощность или согласовать дату",
                )
            )
        needs.append(
            Need(
                order_id=order.order_id,
                allocated_pcs=allocated,
                produce_pcs=produce,
                pallets=produce / sku.pcs_per_pallet,
                runtime_min=float(Decimal(produce) / sku.rate_per_min),
                film_kg=float(film_required),
                film_left_kg=float(balance) if balance is not None else None,
                scheduled_pcs=scheduled,
                unplanned_pcs=unplanned,
            )
        )

    for team in inputs.teams:
        team_jobs = [job for job in jobs if job.area == team.area and job.shift == _shift_id(team.shift)]
        dates = sorted({job.start.date() for job in team_jobs})
        shift_hour = 16 if _shift_id(team.shift) == "2" else 8
        hire_count = 0
        if not dates:
            day = request.start_date
            shift_start = datetime.combine(day, datetime.min.time(), ZONE).replace(hour=shift_hour)
            absence = next((a for a in inputs.absences if a.team_id == team.team_id and a.date == day), None)
            absent_men = absence.absent_men if absence else team.absent_men
            absent_women = absence.absent_women if absence else team.absent_women
            absence_time = shift_start.replace(hour=15, minute=45)
            if absence and request.as_of >= absence_time:
                absent_men = max(absent_men, absence.absent_men)
                absent_women = max(absent_women, absence.absent_women)
            staff.append(
                Staff(
                    area=team.area,
                    shift=team.shift,
                    start=shift_start,
                    end=shift_start + timedelta(hours=8),
                    required=People(men=0, women=0),
                    own=People(men=max(0, team.men - absent_men), women=max(0, team.women - absent_women)),
                    incoming=People(men=0, women=0),
                    outgoing=People(men=0, women=0),
                    hired=People(men=0, women=0),
                    missing=People(men=0, women=0),
                )
            )
            continue
        for day in dates:
            shift_start = datetime.combine(day, datetime.min.time(), ZONE).replace(hour=shift_hour)
            shift_end = shift_start + timedelta(hours=8)
            checkpoints = {shift_start, shift_end}
            for job in team_jobs:
                if job.start.date() == day:
                    checkpoints.update((max(shift_start, job.start), min(shift_end, job.end)))
            if any(a.team_id == team.team_id and a.date == day for a in inputs.absences):
                absence_at = datetime.combine(day, datetime.min.time(), ZONE).replace(hour=15, minute=45)
                if shift_start < absence_at < shift_end:
                    checkpoints.add(absence_at)
            for begin, end in pairwise(sorted(checkpoints)):
                active = [
                    job
                    for job in team_jobs
                    if job.start < end and job.end > begin and job.start.date() == day
                ]
                if not active:
                    continue
                required_men = required_women = 0
                for job in active:
                    sku = sku_by_id[next(order.sku for order in orders if order.order_id == job.order_id)]
                    men_match = re.search(r"(\d+)\s*м", sku.crew_rule)
                    women_match = re.search(r"(\d+)\s*ж", sku.crew_rule)
                    if men_match:
                        required_men += int(men_match.group(1))
                    if women_match:
                        required_women += int(women_match.group(1))
                    if not men_match and not women_match:
                        conflicts.append(
                            Conflict(
                                code="DATA_MISSING",
                                severity="blocking",
                                order_id=job.order_id,
                                machine_id=job.machine_id,
                                area=team.area,
                                message="Неизвестен состав бригады",
                                missing=None,
                                unit=None,
                                action="Уточнить технологическое требование",
                            )
                        )
                wrapper = 1 if team.area == "Полиэтилен" else 0
                absence = next(
                    (a for a in inputs.absences if a.team_id == team.team_id and a.date == day), None
                )
                absent_men = absence.absent_men if absence else team.absent_men
                absent_women = absence.absent_women if absence else team.absent_women
                absence_time = datetime.combine(day, datetime.min.time(), ZONE).replace(hour=15, minute=45)
                if absence and begin < absence_time < end and request.as_of >= absence_time:
                    absent_men = max(absent_men, absence.absent_men)
                    absent_women = max(absent_women, absence.absent_women)
                own_men = max(0, team.men - absent_men)
                own_women = max(0, team.women - absent_women)
                shortage_men = max(0, required_men - own_men)
                shortage_women = max(0, required_women - own_women)
                remaining_hires = max(0, inputs.settings.hire_limit - hire_count)
                wrapper_men = min(wrapper, max(0, own_men - required_men))
                wrapper_women = min(wrapper - wrapper_men, max(0, own_women - required_women))
                wrapper_shortage = wrapper - wrapper_men - wrapper_women
                hired_men = min(shortage_men, remaining_hires)
                remaining_hires -= hired_men
                hire_wrapper = min(wrapper_shortage, remaining_hires)
                remaining_hires -= hire_wrapper
                hired_men += hire_wrapper
                hired_women = min(shortage_women, remaining_hires)
                hire_count += hired_men + hired_women
                missing_men = max(0, shortage_men - hired_men)
                missing_women = max(0, shortage_women - hired_women)
                staff.append(
                    Staff(
                        area=team.area,
                        shift=team.shift,
                        start=begin,
                        end=end,
                        required=People(men=required_men + wrapper, women=required_women),
                        own=People(men=own_men, women=own_women),
                        incoming=People(men=0, women=0),
                        outgoing=People(men=0, women=0),
                        hired=People(men=hired_men, women=hired_women),
                        missing=People(men=missing_men, women=missing_women),
                    )
                )
                if hired_men + hired_women:
                    hires.append(
                        Hire(
                            area=team.area,
                            start=begin,
                            end=end,
                            hours=8,
                            people=People(men=hired_men, women=hired_women),
                        )
                    )
                if missing_men + missing_women:
                    conflicts.append(
                        Conflict(
                            code="STAFF_SHORTAGE",
                            severity="blocking",
                            order_id=None,
                            machine_id=None,
                            area=team.area,
                            message="Недостаточно работников после разрешённого найма",
                            missing=float(missing_men + missing_women),
                            unit="people",
                            action="Перенести часть заказа",
                        )
                    )

    result = Result(
        status="partial" if conflicts else "feasible",
        needs=needs,
        jobs=jobs,
        staff=staff,
        transfers=[],
        hires=hires,
        conflicts=conflicts,
        diff=[],
    )
    if previous:
        old = job_labels(previous)
        current = job_labels(result)
        result.diff = [
            Difference(
                entity="job",
                key=key,
                before=old.get(key),
                after=current.get(key),
            )
            for key in sorted(old.keys() | current.keys())
            if old.get(key) != current.get(key)
        ]
    return result
