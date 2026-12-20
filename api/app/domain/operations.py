"""Зависимости операций, переводы и заявки на наём."""

import math
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from app.domain.models import (
    Conflict,
    Difference,
    Hire,
    Inputs,
    Job,
    Order,
    People,
    PreviewRequest,
    Result,
    Sku,
    Staff,
    Supply,
    Team,
)

ZONE = ZoneInfo("Europe/Volgograd")


def new_id(jobs: list[Job], prefix: str) -> str:
    """После переноса старых заданий нумерация может быть разреженной."""
    occupied = {j.job_id for j in jobs}
    number = len(jobs) + 1
    while f"{prefix}-{number}" in occupied:
        number += 1
    return f"{prefix}-{number}"


def prepare(
    order: Order,
    sku: Sku,
    build: list[tuple[Supply, int]],
    capacity: int,
    inputs: Inputs,
    request: PreviewRequest,
    jobs: list[Job],
    frozen: list[Job],
) -> tuple[list[Job], datetime, Conflict | None]:
    """Резервируем недостающее сырьё до фасовки. Пробные интервалы возвращаем
    только при готовности всех компонентов. Коробки готовит та же линия ЦФГП.
    Для обоих процессов нужны явно заданные пользователем нормы."""
    cutoff = request.as_of.astimezone(ZONE)
    horizon = min(order.ship_date, request.start_date + timedelta(days=request.days - 1))
    ready = cutoff
    staged = []
    for item, available in build:
        press = item.kind == "tablet"
        op = "press" if press else "prep"
        source = next(s for s in inputs.skus if s.sku == item.press_sku) if press else sku
        remaining = capacity * item.per_unit - available
        for prior in frozen:
            if prior.order_id == order.order_id and prior.operation == op:
                remaining -= prior.qty
                # Даже завершённая склейка не открывает фасовку в тот же день.
                release = (
                    prior.end
                    if press
                    else datetime.combine(prior.start.date() + timedelta(days=1), datetime.min.time(), ZONE)
                    + timedelta(hours=8)
                )
                ready = max(ready, release)
        rate = source.rate_per_min * 60 if press else item.prep_per_hour
        for offset in range(request.days):
            day = request.start_date + timedelta(days=offset)
            if day in (inputs.closed_days or []) or (order.period_start and day < order.period_start):
                continue
            midnight = datetime.combine(day, datetime.min.time(), ZONE)
            if remaining <= 0 or day > horizon or (not press and day >= horizon):
                break
            if not press and cutoff >= midnight + timedelta(hours=9):
                continue
            for machine in [source.primary, *source.alternatives]:
                if not any(m.machine_id == machine for m in inputs.machines):
                    continue
                begin = midnight + timedelta(hours=8)
                end = begin + timedelta(hours=8)
                busy = [j for j in [*jobs, *staged] if j.machine_id == machine and begin <= j.start < end]
                free = inputs.settings.useful_min * 60 - sum((j.end - j.start).total_seconds() for j in busy)
                blocks = sorted(
                    (x.start, x.end)
                    for x in [*busy, *inputs.outages]
                    if x.machine_id == machine and x.start < end and x.end > begin
                )
                cursor = max(cutoff, begin)
                for left, right in [*blocks, (end, end)]:
                    seconds = int(min(free, (left - cursor).total_seconds()))
                    qty = min(remaining, math.floor(seconds * rate / 3600))
                    if qty > 0:
                        duration = math.ceil(qty * 3600 / rate)
                        finish = cursor + timedelta(seconds=duration)
                        staged.append(
                            Job(
                                job_id=new_id([*jobs, *staged], op),
                                order_id=order.order_id,
                                machine_id=machine,
                                area=source.area,
                                shift="1",
                                start=cursor,
                                end=finish,
                                qty=qty,
                                operation=op,
                                locked=False,
                            )
                        )
                        ready = max(ready, finish if press else midnight + timedelta(days=1, hours=8))
                        remaining -= qty
                        free -= duration
                    cursor = max(cursor, right)
        if remaining > 0:
            return (
                [],
                cutoff,
                Conflict(
                    code="PRESS_SHORTAGE" if press else "PREP_LATE",
                    severity="blocking",
                    order_id=order.order_id,
                    machine_id=source.primary,
                    area=source.area,
                    message="Не хватает мощности пресса"
                    if press
                    else "Нет окна для подготовки коробок накануне",
                    missing=remaining,
                    unit="pcs",
                    action="Подтвердите готовый запас или измените срок отгрузки",
                ),
            )
    return staged, ready, None


def permitted_transfer(
    source: Team, donor: Staff, target: Staff, sex: str, jobs: list[Job], begin: datetime, end: datetime
) -> bool:
    """Перевод на смену только по матрице книги. Выборочный допуск к картону не предполагается."""
    rule = source.transfer_rule.lower()
    area = target.area
    if donor.area == "Пресс таблеток":
        return sex == "men" and "любой" in rule
    if area.lower() not in rule or area == "Картон и СТМ":
        return False
    if donor.area == "ЦФГП":
        if sex == "men":
            return area == "Полиэтилен" and "м " in rule
        return area == "Пасты" or (
            area == "Полиэтилен"
            and all(
                j.machine_id in {"Ст4", "Дойпак"} for j in jobs if j.area == area and begin <= j.start < end
            )
        )
    return donor.required.men + donor.required.women == 0 and (
        (donor.area in {"Полиэтилен", "Картон и СТМ"} and area == "ЦФГП")
        or (donor.area == "Мешки" and area in {"ЦФГП", "Пасты"} and sex == "men")
    )


def combine_hires(hires: list[Hire], jobs: list[Job]) -> list[Hire]:
    """Совмещаем только одинаковые роли одного участка. Если линия работает
    после 20:00, сохраняем полную вторую смену. Число одновременных мест не растёт."""
    pending = [h.model_copy(deep=True) for h in hires]
    joined = []
    for first in pending:
        if first.hours != 8 or first.start.hour != 8:
            continue
        second = next(
            (x for x in pending if x.area == first.area and x.start == first.end and x.hours == 8), None
        )
        until = first.start + timedelta(hours=12)
        if not second or any(j.area == first.area and j.start < second.end and j.end > until for j in jobs):
            continue
        overlap = People(
            men=min(first.people.men, second.people.men), women=min(first.people.women, second.people.women)
        )
        if overlap.men + overlap.women:
            for h in (first, second):
                h.people.men -= overlap.men
                h.people.women -= overlap.women
            joined.append(Hire(area=first.area, start=first.start, end=until, hours=12, people=overlap))
    return sorted(
        [h for h in pending + joined if h.people.men + h.people.women], key=lambda h: (h.start, h.area)
    )


def changes_between(before: Result, after: Result) -> list[Difference]:
    """Сравниваем заявки и состав по участку и времени, замечания по причине и заказу."""

    def labels(r: Result):
        data = {}
        for row in r.staff:
            data["staff", f"{row.area} · {row.start:%d.%m %H:%M}"] = " · ".join(
                f"{title} {p.men} м / {p.women} ж"
                for title, p in [
                    ("нужно", row.required),
                    ("свои", row.own),
                    ("получили", row.incoming),
                    ("отдали", row.outgoing),
                    ("не хватает", row.missing),
                ]
            )
        for h in r.hires:
            data["hire", f"{h.area} · {h.start:%d.%m %H:%M} · {h.hours} ч"] = (
                f"{h.people.men} м / {h.people.women} ж"
            )
        for c in r.conflicts:
            key = " · ".join(filter(None, [c.area, c.order_id, c.machine_id, c.message]))
            data["conflict", key] = c.action if c.missing is None else f"{c.missing:g} · {c.action}"
        return data

    a, b = labels(before), labels(after)
    return [
        Difference(entity=k[0], key=k[1], before=a.get(k), after=b.get(k))
        for k in sorted(a.keys() | b.keys())
        if a.get(k) != b.get(k)
    ]
