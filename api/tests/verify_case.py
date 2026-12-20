"""Повторяемая сверка с обезличенной книгой организатора без записи в базу."""

import os
from collections import defaultdict
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from statistics import median
from time import perf_counter

from openpyxl import load_workbook

from app.domain.models import PreviewRequest, Result
from app.domain.planner import RULES_VERSION, calculate
from app.services.importer import parse_workbook


def verify_reference(content: bytes) -> None:
    """Сверяет D=E+F и I+J с дефицитом D−G−H. Излишек донора не считаем отрицательным наймом."""
    book = load_workbook(BytesIO(content), read_only=True)
    sheet = book["Эталон_07-08_декабря"]
    groups = defaultdict(int)
    count = 0
    for index, row in enumerate(sheet.iter_rows(min_row=5, max_row=20, values_only=True), 5):
        need, men, women, own, incoming, hm, hw = row[3:10]
        if (
            need != men + women
            or max(0, need - own - incoming) != hm + hw
            or row[10] != f"=I{index}+J{index}"
        ):
            raise ValueError(f"Расхождение эталона в строке {index}")
        count += 1
        groups[row[0], row[1]] += hm + hw
    book.close()
    if count != 16 or len(groups) != 4:
        raise ValueError("Ожидалось 16 строк и четыре смены")
    print("Баланс эталона, строк", count)
    for (day, shift), value in sorted(groups.items()):
        print(day, shift, "наём по участкам", value)


def compare_orders(content: bytes, result: Result) -> None:
    """Независимо считаем колонки I, J, K и M исходного Excel до округления для вывода.

    Применимо к контрольной книге с одним заказом на SKU. На повторах требуется
    общее резервирование, поэтому построчную формулу нельзя считать эталоном.
    """
    book = load_workbook(BytesIO(content), read_only=True, data_only=True)
    ref = {r[0]: r for r in book["Справочник_позиций"].iter_rows(min_row=5, max_row=26, values_only=True)}
    rows = list(book["Заказы_и_остатки"].iter_rows(min_row=5, max_row=19, values_only=True))
    book.close()
    if len({r[4] for r in rows}) != 15 or len(result.needs) != 15:
        raise ValueError("Для сверки необходим исходный набор из 15 разных позиций")
    checks = 0
    for row in rows:
        product = ref[row[4]]
        n = next(n for n in result.needs if n.order_id == row[0])
        qty = max(0, row[6] - row[7])
        expected = (qty, qty / product[9], qty / (product[10] * 60), qty * product[15] / 1000)
        actual = (n.produce_pcs, n.pallets, n.runtime_min / 60, n.film_kg)
        for column, x, y in zip("IJKM", expected, actual, strict=True):
            if abs(x - y) > 1e-8:
                raise ValueError(f"{row[0]}, столбец {column}: ожидалось {x}, получено {y}")
            checks += 1
    print("Совпадений по формулам заказов", checks)


def main() -> None:
    """Проверяет исходный расчёт и эффект отключения дублёра при односменном окне."""
    content = Path(os.environ["BIONIX_SAMPLE"]).read_bytes()
    print("SHA256", sha256(content).hexdigest(), "правила", RULES_VERSION)
    inputs, _ = parse_workbook(content)
    verify_reference(content)
    req = PreviewRequest.model_validate(
        {
            "dataset_id": "control",
            "base_version": 0,
            "start_date": "2026-12-10",
            "days": 9,
            "as_of": "2026-12-10T07:30:00+03:00",
            "changes": [],
        }
    )
    base = calculate(inputs, req)
    compare_orders(content, base)
    print(
        "Потребность, план, вне плана",
        sum(n.produce_pcs for n in base.needs),
        sum(n.scheduled_pcs for n in base.needs),
        sum(n.unplanned_pcs for n in base.needs),
    )
    print("Статус, задания, конфликты", base.status, len(base.jobs), len(base.conflicts))
    for n in base.needs:
        if n.unplanned_pcs:
            print(n.order_id, "вне плана", n.unplanned_pcs)
    print("ORD-109", next(n for n in base.needs if n.order_id == "ORD-109"))
    for duplicate in (True, False):
        scenario = inputs.model_copy(deep=True)
        if not duplicate:
            sku = next(s for s in scenario.skus if s.sku == "SKU-004")
            sku.alternatives.remove("Ст7")
        result = calculate(scenario, req)
        jobs = [j for j in result.jobs if j.order_id == "ORD-113"]
        first = [j for j in jobs if j.start.date() == req.start_date and j.shift == "1"]
        print(
            "Ст7",
            duplicate,
            "первая смена",
            [(j.machine_id, j.qty) for j in first],
            "окончание",
            max(j.end for j in jobs),
        )
    times = []
    for _ in range(30):
        start = perf_counter()
        result = calculate(inputs, req)
        times.append(1000 * (perf_counter() - start))
        if result != base:
            raise ValueError("Повторный расчёт отличается")
    print("30 повторов ядра, медиана и максимум, мс", round(median(times), 2), round(max(times), 2))


if __name__ == "__main__":
    main()
