"""Чтение входящих книг без исполнения формул и макросов."""

import re
from datetime import datetime
from decimal import Decimal
from difflib import get_close_matches
from hashlib import sha256
from io import BytesIO
from zipfile import BadZipFile, ZipFile

import xlrd
from openpyxl import load_workbook

from app.services.importer import ImportFailure, MonthlyPlan, _safe_archive, monthly_plan, parse_upload


def norm(value):
    """Сохраняем цифры, размер упаковки и разделители артикулов."""
    s = str(value or "").lower().replace("ё", "е").replace(",", ".")
    s = re.sub(r"(\d+(?:\.\d+)?)\s*кг\b", lambda m: str(int(Decimal(m[1]) * 1000)) + "г", s)
    return re.sub(r"\s+", "", s)


def match(line, catalog):
    key = "|".join(norm(line[k]) for k in ("code", "product", "customer"))
    line["key"] = key
    items = {x.sku: x for x in catalog.inputs.skus if x.sku not in catalog.archived}
    alias = catalog.aliases.get(key)
    by_code = [x.sku for x in items.values() if norm(x.sku) == norm(line["code"])]
    names = [x.sku for x in items.values() if norm(x.name) == norm(line["product"])]
    if by_code and line["product"] and by_code != names:
        by_code = []
    choice = alias if alias in items else (by_code or (names if not line["code"] else []))
    line["sku"] = choice if isinstance(choice, str) else choice[0] if len(choice) == 1 else ""
    close = get_close_matches(norm(line["product"]), [norm(x.name) for x in items.values()], n=3, cutoff=0.35)
    line["suggest"] = [x.sku for x in items.values() if norm(x.name) in close]
    return line


def analyze(data, name, catalog):
    """Выгрузки накладных разбираем по секциям, не смешивая покупателей."""
    digest = sha256(data).hexdigest()
    lines = []

    def result(kind, note=""):
        return {
            "kind": kind,
            "name": name,
            "digest": digest,
            "note": note,
            "lines": [match(x, catalog) for x in lines],
        }

    if data.startswith(b"\xd0\xcf\x11\xe0"):
        book = xlrd.open_workbook(file_contents=data, on_demand=True)
        try:
            sheet = book.sheet_by_index(0)
            if sheet.nrows > 20000:
                raise ValueError("Слишком много строк")
            if "материал" in name.lower():
                return result("report", f"Расход материалов · {sheet.nrows} строк. Остатки не изменены.")
            rows = [sheet.row_values(i) for i in range(sheet.nrows)]
        finally:
            book.release_resources()
    else:
        try:
            _safe_archive(data)
        except ImportFailure as exc:
            if exc.status == 415 and data.startswith(b"PK"):
                try:
                    with ZipFile(BytesIO(data)) as archive:
                        if any("externalLinks/" in n for n in archive.namelist()):
                            raise ValueError(
                                "Книга содержит внешние связи. Сохраните копию со значениями без внешних связей."
                            ) from exc
                except BadZipFile:
                    raise exc from None
            raise
        try:
            parsed, _ = parse_upload(data)
        except ImportFailure:
            parsed = None
        if parsed is not None and not isinstance(parsed, MonthlyPlan):
            return result("standard")
        book = load_workbook(BytesIO(data), read_only=True, data_only=True, keep_links=False)
        try:
            month = next((x for x in book if norm(x.title) == "массив"), None)
            if month is not None:
                note = "Проверьте год и месяц. Объёмы учитываются отдельно от накладных."
                if not parsed:
                    parsed = monthly_plan(month)
                    note += " Использованы сохранённые значения Excel. Перед загрузкой пересчитайте и сохраните книгу."
                for x in parsed.lines:
                    lines.append(dict(**x.model_dump(), code="", due="", doc=""))
                return result("monthly", note)
            rows = list(
                book.worksheets[0].iter_rows(
                    max_col=64, max_row=min(book.worksheets[0].max_row or 20001, 20001), values_only=True
                )
            )
        finally:
            book.close()
    if len(rows) > 20000:
        raise ValueError("Слишком много строк")
    doc = due = customer = ""
    columns = {}
    months = [
        "января",
        "февраля",
        "марта",
        "апреля",
        "мая",
        "июня",
        "июля",
        "августа",
        "сентября",
        "октября",
        "ноября",
        "декабря",
    ]
    for n, row in enumerate(rows, 1):
        values = [str(x).strip() if x is not None else "" for x in row] + [""] * 64
        keys = list(map(norm, values))
        if "номерсмены" in keys and "номерстанка" in keys:
            return result("report", "Сменный отчёт. Повторные заказы не создаются.")
        title = re.search(r"накладная\s*№\s*(\S+)\s+от\s+(\d+)\s+(\w+)\s+(\d{4})", values[1], re.IGNORECASE)
        if title:
            doc = title[1]
            due = (
                datetime(int(title[4]), months.index(title[3].lower()) + 1, int(title[2])).date().isoformat()
            )
            customer = ""
            columns = {}
            continue
        if keys[1].startswith("покупатель:"):
            customer = values[7]
            continue
        mapping = {
            "qty": ["количество", "кол-во", "шт", "количествошт", "количество,шт", "количество.шт"],
            "code": ["код", "sku", "артикул"],
            "product": ["товар", "номенклатура", "наименование", "продукция"],
            "customer": ["покупатель", "клиент", "заказчик"],
            "due": ["датаотгрузки", "срок", "дата", "отгрузка"],
            "doc": ["заказ", "номерзаказа", "№заказа"],
        }
        fields = {
            k: keys.index(v)
            for k, variants in mapping.items()
            for v in variants + ([norm(catalog.headers[k])] if catalog.headers.get(k) else [])
            if v in keys
        }
        if "qty" in fields and ("code" in fields or "product" in fields):
            columns = fields
            continue
        if not columns or (doc and not values[1].isdigit()):
            continue
        rec = {k: values[columns[k]] if k in columns else "" for k in mapping}
        if not rec["code"] and not rec["product"]:
            continue
        if norm(rec["product"]).startswith("итого"):
            continue
        if doc and norm(values[31]) not in {"шт", "шт."}:
            raise ValueError("Неизвестная единица измерения. Переведите количество в штуки.")
        raw = rec["qty"].replace(" ", "").replace(",", ".")
        rec["qty"] = int(Decimal(raw)) if re.fullmatch(r"\d{1,12}(\.0+)?", raw) else 0
        stamp = rec["due"][:10]
        rec["due"] = due
        for fmt in ("%Y-%m-%d", "%d.%m.%Y"):
            try:
                rec["due"] = datetime.strptime(stamp, fmt).date().isoformat()
                break
            except ValueError:
                continue
        rec.update(row=n, month=0, customer=customer or rec["customer"], doc=doc or rec["doc"], area="")
        lines.append(rec)
    if not lines:
        raise ValueError(
            "Не нашёл заказы. Укажите названия колонок в справочниках или выберите книгу с товаром и количеством."
        )
    return result(
        "orders",
        "Дата накладной предложена как срок. Проверьте её перед расчётом."
        if doc
        else "Проверьте сроки и количество в штуках.",
    )
