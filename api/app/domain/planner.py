import math
import re
from datetime import datetime, timedelta
from decimal import ROUND_FLOOR, Decimal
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
    Transfer,
)
from app.domain.operations import changes_between, combine_hires, new_id, permitted_transfer, prepare

RULES_VERSION = "1.3.0"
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
        if order.period_start and order.period_start > order.ship_date:
            raise ValueError("Срок раньше начала потребности")
        if order.sku not in sku_ids:
            raise ValueError(f"Неизвестный SKU {order.sku}")
    machine_ids = {m.machine_id for m in result.machines}
    teams = {t.team_id: t for t in result.teams}
    if any(item.sku not in sku_ids for item in [*result.stocks, *result.supplies]):
        raise ValueError("Неизвестный SKU в остатках или комплектующих")
    for item in result.supplies:
        if item.press_sku and (
            item.kind != "tablet"
            or not any(x.sku == item.press_sku and x.area == "Пресс таблеток" for x in result.skus)
        ):
            raise ValueError("Выберите полуфабрикат из справочника пресса")
        if item.prep_per_hour and (item.kind != "box" or not item.prep_men + item.prep_women):
            raise ValueError("Для подготовки коробок укажите состав бригады")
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
    if request.strategy in {"labor", "output", "deadline"}:
        # Каждый кандидат проходит полный расчёт, включая перераспределение людей и проверку ограничений.
        variants = [
            _schedule(inputs, request.model_copy(update={"strategy": key}), previous)
            for key in ("deadline", "output", "labor")
        ]

        def score(result):
            missing = sum(x.missing.men + x.missing.women for x in result.staff)
            hire = sum((x.people.men + x.people.women) * x.hours for x in result.hires)
            short = sum(bool(x.unplanned_pcs) for x in result.needs)
            output = sum(x.scheduled_pcs for x in result.needs)
            if request.strategy == "labor":
                return (missing, hire, short, -output)
            if request.strategy == "output":
                return (missing, -output, short, hire)
            return (missing, short, -output, hire)

        return min(variants, key=score)
    return _schedule(inputs, request, previous)


def _schedule(inputs: Inputs, request: PreviewRequest, previous: Result | None = None) -> Result:
    sku_by_id = {sku.sku: sku for sku in inputs.skus}
    # Сохранённые интервалы до среза нельзя переписать новым расчётом.
    cutoff = request.as_of.astimezone(ZONE)
    frozen = [j for j in previous.jobs if j.start < cutoff] if previous else []
    fixed_ids = {j.order_id for j in frozen}
    if not fixed_ids.issubset({o.order_id for o in inputs.orders if not o.cancelled}):
        raise ValueError("Начатый заказ нельзя отменить целиком. Уменьшите остаток до фактического выпуска.")
    for j in frozen:
        if not request.start_date <= j.start.date() < request.start_date + timedelta(days=request.days):
            raise ValueError("Сохраните начатые задания в пределах периода расчёта")
        if any(x.machine_id == j.machine_id and x.start < j.end and x.end > j.start for x in inputs.outages):
            raise ValueError(f"{j.order_id} уже начат. Уточните фактический интервал простоя")

    def objective(order):
        """Меняем порядок распределения ограниченной мощности внутри приоритета."""
        sku = sku_by_id[order.sku]
        rate = min(float(sku.rate_per_min), order.rate_cap or float("inf"))
        if request.strategy == "output":
            return (-rate, -order.qty)
        if request.strategy == "labor":
            return (sku.crew_size / rate, order.qty / rate)
        return ()

    orders = sorted(
        (order for order in inputs.orders if not order.cancelled),
        key=lambda order: (
            order.order_id not in fixed_ids,
            {"network": 0, "wholesale": 1, "stock": 2}[order.priority],
            objective(order),
            order.ship_date,
            not bool(order.truck_confirmed),
            order.order_id,
        ),
    )
    stock_left = {stock.sku: stock.finished_pcs for stock in inputs.stocks}
    film_left = {stock.sku: stock.film_kg for stock in inputs.stocks}
    jobs: list[Job] = list(frozen)
    needs: list[Need] = []
    conflicts: list[Conflict] = []
    staff: list[Staff] = []
    hires: list[Hire] = []

    supply_left = {(s.sku, s.kind): s.available_pcs for s in inputs.supplies}
    earliest = {}
    parts = {}
    pending = []
    machines = {m.machine_id for m in inputs.machines}
    for order in orders:
        sku = sku_by_id[order.sku]
        if order.rate_cap is not None:
            sku = sku.model_copy(update={"rate_per_min": min(sku.rate_per_min, Decimal(str(order.rate_cap)))})
        known_stock = sku.sku in stock_left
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
        if inputs.catalog_version is not None and not known_stock:
            film_capacity = 0
            conflicts.append(
                Conflict(
                    code="UNKNOWN_STOCK",
                    severity="blocking",
                    order_id=order.order_id,
                    machine_id=None,
                    area=sku.area,
                    message="Уточните остатки продукции и плёнки",
                    missing=None,
                    unit=None,
                    action="Укажите остатки в материалах",
                )
            )
        elif film_capacity < produce:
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
        # Списание всех компонентов ограничено размером одной и той же партии.
        remaining = film_capacity
        ready = datetime.combine(request.start_date, datetime.min.time(), ZONE)
        supplies = {s.kind: s for s in inputs.supplies if s.sku == sku.sku}
        required = set(supplies)
        if sku.area == "ЦФГП":
            required.add("tablet")
            if "картон" in sku.name.lower() or "короб" in sku.name.lower():
                required.add("box")
        if sku.area == "Пасты":
            required.update(("jar", "lid"))

        def shortage(
            code: str, message: str, action: str, missing: int | None = None, *, order=order, sku=sku
        ):
            conflicts.append(
                Conflict(
                    code=code,
                    severity="blocking",
                    order_id=order.order_id,
                    machine_id=None,
                    area=sku.area,
                    message=message,
                    missing=missing,
                    unit="pcs" if missing is not None else None,
                    action=action,
                )
            )

        if (
            produce
            and film_available is None
            and sku.film_g
            and (known_stock or inputs.catalog_version is None)
        ):
            shortage("DATA_MISSING", "Не указан остаток плёнки", "Введите остаток в разделе «Материалы»")
            remaining = 0
        if (
            produce
            and "биг-бэг" in sku.name.lower()
            and (not order.comment.strip() or "согласовать состав" in order.comment.lower())
        ):
            shortage("DATA_MISSING", "Не указан состав биг-бэга", "Заполните комментарий к заказу")
            remaining = 0
        build = []
        for kind in sorted(required) if produce else []:
            item = supplies.get(kind)
            available = supply_left.get((sku.sku, kind))
            label = {"jar": "банки", "lid": "крышки", "tablet": "таблетки", "box": "коробки"}[kind]
            if not item or available is None:
                code = (
                    "PRESS_SHORTAGE"
                    if kind == "tablet"
                    else "PREP_LATE"
                    if kind == "box" and sku.area == "ЦФГП"
                    else "DATA_MISSING"
                )
                shortage(
                    code,
                    f"Не подтверждены {label}",
                    f"Укажите остаток и расход для {sku.sku} в разделе «Материалы»",
                )
                remaining = 0
                continue
            if item.ready_at:
                ready = max(ready, item.ready_at.astimezone(ZONE))
            if (
                available < produce * item.per_unit
                and sku.area == "ЦФГП"
                and ((kind == "tablet" and item.press_sku) or (kind == "box" and item.prep_per_hour))
            ):
                build.append((item, available))
                continue
            if available < produce * item.per_unit:
                shortage(
                    "PRESS_SHORTAGE" if kind == "tablet" else "MATERIAL_SHORTAGE",
                    f"Недостаточно материала ({label})",
                    "Пополните запас или уменьшите партию",
                    produce * item.per_unit - available,
                )
                remaining = min(remaining, available // item.per_unit)
        parts[order.order_id] = build
        earliest[order.order_id] = max(
            ready, datetime.combine(order.period_start or request.start_date, datetime.min.time(), ZONE)
        )
        for kind, item in supplies.items():
            if item.available_pcs is not None:
                supply_left[sku.sku, kind] = max(0, supply_left[sku.sku, kind] - remaining * item.per_unit)
        if film_available is not None:
            film_left[sku.sku] = max(
                Decimal(0), film_available - Decimal(remaining) * sku.film_g / Decimal(1000)
            )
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
    rates = {entry[0].order_id: entry[1] for entry in pending}
    budget = timedelta(minutes=inputs.settings.useful_min)
    for job in frozen:
        if job.operation == "production":
            capacities[job.order_id] -= job.qty
            if capacities[job.order_id] < 0 or job.machine_id not in allowed[job.order_id]:
                raise ValueError(
                    f"{job.order_id} уже начат. Правка уменьшает обеспеченный выпуск ниже начатого объёма"
                )
    for lock in sorted(inputs.locks, key=lambda item: item.start):
        start, end = lock.start.astimezone(ZONE), lock.end.astimezone(ZONE)
        if start < cutoff:
            if any(
                j.locked
                and j.order_id == lock.order_id
                and j.machine_id == lock.machine_id
                and j.start == start
                and j.end == end
                and j.qty == lock.qty
                for j in frozen
            ):
                continue
            raise ValueError("Нельзя закрепить задание раньше времени расчёта")
        shift = "1" if start.hour < 16 else "2"
        begin = start.replace(hour=8 if shift == "1" else 16, minute=0, second=0, microsecond=0)
        occupied = [j for j in jobs if j.machine_id == lock.machine_id]
        used = sum(
            (j.end - j.start for j in occupied if begin <= j.start < begin + timedelta(hours=8)), timedelta()
        )
        oid = lock.order_id
        if (
            lock.machine_id not in allowed.get(oid, [])
            or start.date() in (inputs.closed_days or [])
            or start < earliest[oid]
            or (
                "биг-бэг" in rates[oid].name.lower()
                and start.date() != next(o.ship_date for o in orders if o.order_id == oid)
            )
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
                job_id=new_id(jobs, "lock"),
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
        build = parts[order.order_id]
        if build and capacity:
            dependencies, ready_at, failure = prepare(
                order, sku, build, capacity, inputs, request, jobs, frozen
            )
            if failure:
                if any(
                    j.order_id == order.order_id and j.operation == "production" and j not in frozen
                    for j in jobs
                ):
                    raise ValueError("Закрепление не обеспечено полуфабрикатом или упаковкой")
                conflicts.append(failure)
                capacities[order.order_id] = 0
                capacity = sum(
                    j.qty for j in frozen if j.order_id == order.order_id and j.operation == "production"
                )
            else:
                jobs.extend(dependencies)
                earliest[order.order_id] = max(earliest[order.order_id], ready_at)
                if any(
                    j.order_id == order.order_id
                    and j.operation == "production"
                    and j not in frozen
                    and j.start < ready_at
                    for j in jobs
                ):
                    raise ValueError("Фасовка закреплена раньше готовности материалов")
        prep_days = {
            j.start.date() + timedelta(days=1)
            for j in jobs
            if j.operation == "prep" and j.order_id == order.order_id
        }
        if prep_days and any(
            j.order_id == order.order_id and j.operation == "production" and j.start.date() not in prep_days
            for j in jobs
        ):
            raise ValueError("Закрепление фасовки должно следовать за днём подготовки коробок")
        remaining = capacities[order.order_id]
        scheduled = capacity - remaining
        for day_offset in range(request.days):
            day = request.start_date + timedelta(days=day_offset)
            if day > order.ship_date or not remaining:
                break
            if day in (inputs.closed_days or []) or (prep_days and day not in prep_days):
                continue
            if "биг-бэг" in sku.name.lower() and day != order.ship_date:
                continue
            shifts = [("1", 8), ("2", 16)]
            if request.strategy == "labor":
                # Сначала пробуем смену с максимальным собственным штатом.
                shifts.sort(
                    key=lambda pair: (
                        -sum(
                            t.men + t.women - t.absent_men - t.absent_women
                            for t in inputs.teams
                            if t.area == sku.area and _shift_id(t.shift) == pair[0]
                        )
                    )
                )
            for shift, start_hour in shifts:
                for machine_id in candidates:
                    begin = datetime.combine(day, datetime.min.time(), ZONE).replace(hour=start_hour)
                    until = begin + timedelta(hours=8)
                    occupied = [j for j in jobs if j.machine_id == machine_id and begin <= j.start < until]
                    free = budget - sum((j.end - j.start for j in occupied), timedelta())
                    blocks = sorted(
                        (x.start, x.end)
                        for x in [*occupied, *inputs.outages]
                        if x.machine_id == machine_id and x.start < until and x.end > begin
                    )
                    cursor = max(begin, cutoff, earliest[order.order_id])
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
                                    job_id=new_id(jobs, "job"),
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

    # Считаем одновременную нагрузку между границами заданий. Наём
    # резервируется один раз на смену по пику, а не заново на каждый интервал.
    transfers: list[Transfer] = []
    areas = {(t.area, _shift_id(t.shift)): t for t in inputs.teams}
    active_shifts = {(j.area, j.shift, j.start.date()) for j in jobs}
    active_shifts.update(
        (area, sh, d)
        for d, sh in {(request.start_date, "1"), (request.start_date, "2")}
        | {(d, s) for _, s, d in active_shifts}
        for area, shift in areas
        if sh == shift
    )
    active_shifts.update(
        (t.area, _shift_id(t.shift), a.date)
        for t in inputs.teams
        for a in inputs.absences
        if a.team_id == t.team_id
        and request.start_date <= a.date < request.start_date + timedelta(days=request.days)
    )
    for day, shift in sorted({(d, sh) for _, sh, d in active_shifts}):
        begin = datetime.combine(day, datetime.min.time(), ZONE).replace(hour=8 if shift == "1" else 16)
        end = begin + timedelta(hours=8)
        # Десятичасовые выходы первой смены ещё заняты с 16:00 до 18:00.
        balance_limit = max(
            0,
            inputs.settings.hire_limit
            - sum(h.people.men + h.people.women for h in hires if h.start < begin < h.end),
        )
        caps = {}
        rows = []
        for area in sorted({a for a, sh, d in active_shifts if d == day and sh == shift}):
            team = areas.get((area, shift))
            absence = next(
                (a for a in inputs.absences if team and a.team_id == team.team_id and a.date == day), team
            )
            caps[area] = absence
            men = max(0, team.men - absence.absent_men) if team else 0
            women = max(0, team.women - absence.absent_women) if team else 0
            work = [j for j in jobs if j.area == area and j.shift == shift and j.start.date() == day]
            peak_m = peak_w = 0
            for point in {j.start for j in work}:
                need_m = need_w = flexible = 0
                for j in work:
                    if not j.start <= point < j.end:
                        continue
                    sku = rates[j.order_id]
                    if j.operation != "production":
                        part = next(
                            x
                            for x in inputs.supplies
                            if x.sku == sku.sku and x.kind == ("tablet" if j.operation == "press" else "box")
                        )
                        if j.operation == "prep":
                            need_m += part.prep_men
                            need_w += part.prep_women
                            continue
                        sku = sku_by_id[part.press_sku]
                    rule = sku.crew_rule.split("(")[0]
                    male = re.search(r"(\d+)\s*м", rule)
                    female = re.search(r"(\d+)\s*ж", rule)
                    if not male and not female:
                        conflicts.append(
                            Conflict(
                                code="DATA_MISSING",
                                severity="blocking",
                                area=area,
                                order_id=j.order_id,
                                machine_id=j.machine_id,
                                message="Не указан состав бригады",
                                missing=None,
                                unit=None,
                                action="Уточнить норматив",
                            )
                        )
                    need_m += int(male[1]) if male else 0
                    need_w += int(female[1]) if female else 0
                    flexible += int("или" in sku.crew_rule and j.machine_id == "Ст4")
                substitute = min(flexible, max(0, need_w - women), max(0, men - need_m))
                need_m += substitute
                need_w -= substitute
                if area == "Полиэтилен":
                    if men > need_m or women <= need_w:
                        need_m += 1
                    else:
                        need_w += 1
                peak_m, peak_w = max(peak_m, need_m), max(peak_w, need_w)
            rows.append(
                Staff(
                    area=area,
                    shift=shift,
                    start=begin,
                    end=end,
                    required=People(men=peak_m, women=peak_w),
                    own=People(men=men, women=women),
                    incoming=People(men=0, women=0),
                    outgoing=People(men=0, women=0),
                    hired=People(men=0, women=0),
                    missing=People(men=0, women=0),
                )
            )
        # Резервируем донору его максимум на всю смену. Переводы за пределы
        # явно указанной смены бригады не допускаются.
        for row in rows:
            if (row.area, shift) not in areas:
                row.missing = row.required.model_copy()
                conflicts.append(
                    Conflict(
                        code="STAFF_SHORTAGE",
                        severity="blocking",
                        area=row.area,
                        order_id=None,
                        machine_id=None,
                        message=f"{day:%d.%m}, смена {shift}. Нет данных о штате",
                        missing=row.required.men + row.required.women,
                        unit="people",
                        action="Подтвердите состав смены или перенесите задание",
                    )
                )
                continue
            for sex in ("men", "women"):
                shortage = max(0, getattr(row.required, sex) - getattr(row.own, sex))
                for donor in rows:
                    source = areas.get((donor.area, shift))
                    if not shortage or not source or donor is row:
                        continue
                    if not permitted_transfer(source, donor, row, sex, jobs, begin, end):
                        continue
                    spare = (
                        getattr(donor.own, sex) - getattr(donor.required, sex) - getattr(donor.outgoing, sex)
                    )
                    count = min(shortage, spare)
                    if count <= 0:
                        continue
                    setattr(donor.outgoing, sex, getattr(donor.outgoing, sex) + count)
                    setattr(row.incoming, sex, getattr(row.incoming, sex) + count)
                    transfers.append(
                        Transfer(
                            from_team=source.team_id,
                            to_area=row.area,
                            start=begin,
                            end=end,
                            people=People(
                                men=count if sex == "men" else 0, women=count if sex == "women" else 0
                            ),
                        )
                    )
                    shortage -= count
                cap = getattr(caps[row.area], f"hire_{sex}_cap", None)
                hired = min(shortage, balance_limit, cap if cap is not None else shortage)
                balance_limit -= hired
                setattr(row.hired, sex, hired)
                setattr(row.missing, sex, shortage - hired)
            if row.hired.men or row.hired.women:
                hours = 10 if row.area == "Пасты" and shift == "1" else 8
                hires.append(
                    Hire(
                        area=row.area,
                        start=begin,
                        end=begin + timedelta(hours=hours),
                        hours=hours,
                        people=row.hired,
                    )
                )
            if row.missing.men or row.missing.women:
                conflicts.append(
                    Conflict(
                        code="HIRE_LIMIT",
                        severity="blocking",
                        area=row.area,
                        order_id=None,
                        machine_id=None,
                        message=f"{day:%d.%m}, смена {shift}. Недостаточно доступных наёмников",
                        missing=row.missing.men + row.missing.women,
                        unit="people",
                        action="Перенесите менее приоритетное задание или измените состав смены",
                    )
                )
        staff.extend(rows)

    result = Result(
        status="partial" if conflicts else "feasible",
        needs=needs,
        jobs=jobs,
        staff=staff,
        transfers=transfers,
        hires=combine_hires(hires, jobs),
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
        result.diff.extend(changes_between(previous, result))
    return result
