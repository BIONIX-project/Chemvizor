import hashlib
import io
import re
import zipfile
from datetime import date, datetime
from decimal import Decimal
from zipfile import BadZipFile

from defusedxml import ElementTree
from defusedxml.common import DefusedXmlException
from openpyxl import load_workbook
from openpyxl.utils import get_column_letter
from pydantic import BaseModel, ValidationError

from app.domain.models import Inputs

MAX_UPLOAD = 10 * 1024 * 1024
MAX_UNPACKED = 100 * 1024 * 1024


class ImportFailure(Exception):
    def __init__(self, issues: list[dict], status: int = 422, code: str = "INVALID_IMPORT"):
        self.issues, self.status, self.code = issues, status, code


def _safe_archive(content: bytes) -> None:
    """Проверяем контейнер OOXML до чтения листов. Нормализованные имена должны быть уникальны."""
    if len(content) > MAX_UPLOAD:
        raise ImportFailure([], 413, "FILE_TOO_LARGE")
    try:
        with zipfile.ZipFile(io.BytesIO(content)) as archive:
            infos = archive.infolist()
            if len(infos) > 500 or sum(item.file_size for item in infos) > MAX_UNPACKED:
                raise ImportFailure([], 413, "FILE_TOO_LARGE")
            names = {item.filename.casefold() for item in infos}
            if len(names) != len(infos) or not {"[content_types].xml", "xl/workbook.xml"} <= names:
                raise ImportFailure([], 415, "UNSUPPORTED_FILE")
            if any(
                item.flag_bits & 1 or item.compress_type not in {zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED}
                for item in infos
            ):
                raise ImportFailure([], 415, "UNSUPPORTED_FILE")
            if any(
                item.filename.startswith("/") or "\\" in item.filename or ".." in item.filename.split("/")
                for item in infos
            ):
                raise ImportFailure([], 415, "UNSUPPORTED_FILE")
            if any(
                item.filename.lower().endswith("vbaproject.bin") or "externallinks/" in item.filename.lower()
                for item in infos
            ):
                raise ImportFailure([], 415, "UNSUPPORTED_FILE")
            for item in infos:
                if item.filename.lower().endswith((".xml", ".rels")):
                    root = ElementTree.fromstring(archive.read(item), forbid_dtd=True)
                    if root.tag.endswith("Relationships") and any(
                        relation.attrib.get("TargetMode") == "External" for relation in root
                    ):
                        raise ImportFailure([], 415, "UNSUPPORTED_FILE")
    except (zipfile.BadZipFile, ElementTree.ParseError, DefusedXmlException, EOFError):
        raise ImportFailure([], 415, "UNSUPPORTED_FILE") from None


def _number(value, default=0):
    if value is None or value == "":
        return default
    if isinstance(value, (int, float)):
        return value
    cleaned = str(value).replace(" ", "").replace(",", ".")
    match = re.search(r"-?\d+(?:\.\d+)?", cleaned)
    return float(match.group()) if match else default


def _date(value):
    if isinstance(value, datetime):
        return value.date().isoformat()
    if isinstance(value, date):
        return value.isoformat()
    text = str(value).strip()
    for pattern in ("%Y-%m-%d", "%d.%m.%Y"):
        try:
            return datetime.strptime(text, pattern).date().isoformat()
        except ValueError:
            pass
    raise ValueError("Ожидается дата YYYY-MM-DD или ДД.ММ.ГГГГ")


def _split_machines(value):
    if not value or str(value).strip().lower() in {"нет", "—", "-"}:
        return []
    return re.findall(
        r"(?:Ст\d+|Дойпак|Картон_\d+|СТМ_\d+|Мешки_\d+|Пасты_\d+|Пресс_\d+|ЦФГП_\w+)", str(value)
    )


def _area(value):
    label = re.sub(r"\s*\(.*", "", str(value)).strip()
    if label.startswith("Мешки"):
        return "Мешки"
    if "паст" in label.lower():
        return "Пасты"
    return label


class MonthlyLine(BaseModel):
    row: int
    customer: str
    product: str
    area: str
    month: int
    qty: int


class MonthlyPlan(BaseModel):
    lines: list[MonthlyLine]
    source_rows: int


def monthly_plan(sheet) -> MonthlyPlan:
    """Читаем только прямые строки планов в штуках. Сводные итоги,
    факт, персональные и финансовые поля не входят в ответ или снимки."""
    rows = sheet.iter_rows(max_col=100, values_only=True)
    names = ["янв", "фев", "март", "апр", "май", "июнь", "июль", "авг", "сент", "окт", "ноя", "дек"]

    def invalid(message, row=None, column=None):
        raise ImportFailure(
            [{"path": "/file", "sheet": sheet.title, "row": row, "column": column, "message": message}]
        )

    for number, raw in enumerate(rows, 1):
        keys = [" ".join(str(v or "").lower().split()) for v in raw]
        if "покупатель" in keys and "номенклатура" in keys:
            break
        if number >= 20:
            invalid("Не найдены заголовки покупателя и номенклатуры")
    else:
        invalid("Лист месячного плана пуст")
    columns = {
        idx: month
        for month, name in enumerate(names, 1)
        for idx, key in enumerate(keys)
        if key == f"план {name}, шт"
    }
    if not columns or len(set(columns.values())) != len(columns):
        invalid("Проверьте столбцы помесячного плана в штуках", number)
    lines = []
    count = 0
    for row, values in enumerate(rows, number + 1):
        if row > 20000:
            invalid("Слишком много строк для просмотра")
        product = values[keys.index("номенклатура")]
        customer = values[keys.index("покупатель")]
        area = values[keys.index("цех/станок")] if "цех/станок" in keys else None
        if not product and not customer and not any(values[k] for k in columns):
            continue
        count += 1
        resolved = {}
        for col in sorted(columns):
            month = columns[col]
            value = values[col]
            if value is None or value == "":
                continue
            # Разрешено умножение чисел или предыдущего плана той же строки на число.
            text = str(value).strip().replace(",", ".")
            pair = re.fullmatch(r"=(\d{1,12}(?:\.\d{1,8})?)\*(\d{1,12}(?:\.\d{1,8})?)", text)
            ref = re.fullmatch(r"=([A-Z]{1,2})(\d+)\*(\d{1,12}(?:\.\d{1,8})?)", text)
            if ref and int(ref[2]) == row and ref[1] in resolved:
                qty = resolved[ref[1]] * Decimal(ref[3])
            elif pair:
                qty = Decimal(pair[1]) * Decimal(pair[2])
            elif re.fullmatch(r"\d{1,12}(?:\.0+)?", text):
                qty = Decimal(text)
            else:
                invalid("Укажите план в штуках целым числом", row, get_column_letter(col + 1))
            if qty != int(qty) or qty > 10**12:
                invalid("Некорректное количество", row, get_column_letter(col + 1))
            resolved[get_column_letter(col + 1)] = qty
            if qty:
                if not product or not customer:
                    invalid("Заполните покупателя и номенклатуру", row)
                lines.append(
                    MonthlyLine(
                        row=row,
                        customer=str(customer),
                        product=str(product),
                        area=str(area or ""),
                        month=month,
                        qty=int(qty),
                    )
                )
    if not lines:
        invalid("Не найдены ненулевые месячные планы в штуках")
    return MonthlyPlan(lines=lines, source_rows=count)


def parse_workbook(content: bytes) -> tuple[Inputs, str]:
    data, digest = parse_upload(content)
    if isinstance(data, MonthlyPlan):
        raise ImportFailure(
            [{"path": "/file", "message": "Для сменного расчёта нужна производственная книга"}]
        )
    return data, digest


def parse_upload(content: bytes) -> tuple[Inputs | MonthlyPlan, str]:
    _safe_archive(content)
    try:
        workbook = load_workbook(io.BytesIO(content), read_only=True, data_only=False)
    except (BadZipFile, OSError, ValueError, KeyError):
        raise ImportFailure([], 415, "UNSUPPORTED_FILE") from None
    sheets = {sheet.title: sheet for sheet in workbook.worksheets}
    required = {"Справочник_позиций", "Заказы_и_остатки", "Штат_и_ограничения"}
    if not required <= sheets.keys():
        source = next((v for k, v in sheets.items() if k.strip().casefold() == "массив"), None)
        if source is not None:
            try:
                return monthly_plan(source), hashlib.sha256(content).hexdigest()
            finally:
                workbook.close()
        raise ImportFailure(
            [
                {
                    "path": "/file",
                    "sheet": None,
                    "row": None,
                    "column": None,
                    "message": "Для сменного плана нужны листы "
                    + ", ".join(sorted(required - sheets.keys()))
                    + ". Для помесячного плана нужен лист «массив».",
                }
            ]
        )
    warnings: list[dict] = []
    skus, sku_names = [], {}
    machines: dict[str, dict] = {}
    sku_sheet = sheets["Справочник_позиций"]
    header_row = next(
        (i for i, row in enumerate(sku_sheet.iter_rows(values_only=True), 1) if "Код_SKU" in row), None
    )
    if header_row is None:
        raise ImportFailure(
            [
                {
                    "path": "/file",
                    "sheet": sku_sheet.title,
                    "row": None,
                    "column": None,
                    "message": "Не найден заголовок Код_SKU",
                }
            ]
        )
    rows = sku_sheet.iter_rows(min_row=header_row, values_only=True)
    headers = [str(cell).strip() if cell is not None else "" for cell in next(rows)]
    for row_num, row in enumerate(rows, header_row + 1):
        record = dict(zip(headers, row))
        sku_id = record.get("Код_SKU")
        if not sku_id:
            continue
        try:
            # Вычисляемые столбцы книги игнорируем, формулы не исполняем.
            if any(
                str(record.get(k)).startswith("=")
                for k in [
                    "Код_SKU",
                    "Наименование_позиции",
                    "Участок",
                    "Основной_станок",
                    "Дублирующие_станки",
                    "Сканер_ЧЗ",
                    "Шт_на_паллете",
                    "Скорость_уп_мин",
                    "Людей_всего",
                    "Требование_по_полу",
                    "Расход_пленки_г_шт",
                ]
            ):
                raise ValueError("Формулы в источнике данных не принимаются")
            sku_id = str(sku_id).strip()
            if sku_id in sku_names:
                raise ValueError("Повторный код SKU")
            primary = str(record.get("Основной_станок") or "").strip()
            alternatives = _split_machines(record.get("Дублирующие_станки"))
            area_source = str(record.get("Участок") or "")
            area = _area(area_source)
            crew_size = int(_number(record.get("Людей_всего"), 1))
            sku = {
                "sku": sku_id,
                "name": str(record.get("Наименование_позиции") or sku_id),
                "area": area,
                "primary": primary,
                "alternatives": alternatives,
                "requires_scan": {"да": True, "нет": False}.get(str(record.get("Сканер_ЧЗ")).strip().lower()),
                "pcs_per_pallet": int(_number(record.get("Шт_на_паллете"))),
                "rate_per_min": _number(record.get("Скорость_уп_мин")),
                "film_g": _number(record.get("Расход_пленки_г_шт")),
                "crew_size": crew_size,
                "crew_rule": str(record.get("Требование_по_полу") or ""),
            }
            if sku["rate_per_min"] <= 0:
                raise ValueError("Скорость станка должна быть положительной")
            skus.append(sku)
            sku_names[sku_id] = sku["name"]
            for machine_id in [primary, *alternatives]:
                if machine_id:
                    machines[machine_id] = {
                        "machine_id": machine_id,
                        "area": area,
                        "scanner": False
                        if machine_id == "Ст3"
                        else True
                        if machine_id
                        in {
                            "Ст1",
                            "Ст2",
                            "Ст4",
                            "Ст5",
                            "Ст6",
                            "Ст7",
                            "Дойпак",
                            "Пасты_1",
                            "Картон_1",
                            "СТМ_1",
                            "ЦФГП_Столы",
                        }
                        else None,
                    }
        except (ValueError, TypeError, ValidationError) as error:
            column_index = (
                headers.index("Скорость_уп_мин") + 1
                if "Скорость" in str(error) and "Скорость_уп_мин" in headers
                else headers.index("Код_SKU") + 1
            )
            warnings.append(
                {
                    "path": "/file",
                    "sheet": sku_sheet.title,
                    "row": row_num,
                    "column": get_column_letter(column_index),
                    "message": str(error),
                }
            )
    orders, stocks, order_ids = [], {}, set()
    order_sheet = sheets["Заказы_и_остатки"]
    rows = order_sheet.iter_rows(values_only=True)
    for header_index, header in enumerate(rows, 1):
        if "ID_Заказа" in header:
            break
    else:
        raise ImportFailure(
            [
                {
                    "path": "/file",
                    "sheet": order_sheet.title,
                    "row": None,
                    "column": None,
                    "message": "Не найден заголовок ID_Заказа",
                }
            ]
        )
    headers = [str(cell).strip() if cell is not None else "" for cell in header]
    for row_num, row in enumerate(rows, header_index + 1):
        record = dict(zip(headers, row))
        order_id = record.get("ID_Заказа")
        if not order_id or order_id == "ИТОГО":
            continue
        try:
            # Вычисляемые столбцы книги игнорируем, формулы не исполняем.
            if any(
                str(record.get(k)).startswith("=")
                for k in [
                    "ID_Заказа",
                    "Дата_отгрузки",
                    "Клиент",
                    "Приоритет",
                    "Код_SKU",
                    "Заказ_шт",
                    "Остаток_ГП_шт",
                    "Остаток_пленки_кг",
                    "Комментарий_сценария",
                ]
            ):
                raise ValueError("Формулы в строке заказа не принимаются")
            order_id, sku_id = str(order_id).strip(), str(record.get("Код_SKU") or "").strip()
            if order_id in order_ids:
                raise ValueError("Повторный ID заказа")
            if sku_id not in sku_names:
                raise ValueError(f"Код {sku_id} отсутствует в справочнике")
            qty = int(_number(record.get("Заказ_шт")))
            if qty <= 0:
                raise ValueError("Количество заказа должно быть положительным")
            priority_raw = str(record.get("Приоритет") or "").lower()
            if "сеть" in priority_raw:
                priority = "network"
            elif "запас" in priority_raw:
                priority = "stock"
            elif (
                "опт" in priority_raw or "проч" in priority_raw or "обыч" in priority_raw or not priority_raw
            ):
                priority = "wholesale"
            else:
                raise ValueError(f"Неизвестная категория приоритета: {priority_raw}")
            order_ids.add(order_id)
            orders.append(
                {
                    "order_id": order_id,
                    "sku": sku_id,
                    "customer": str(record.get("Клиент") or ""),
                    "priority": priority,
                    "ship_date": _date(record.get("Дата_отгрузки")),
                    "truck_confirmed": None,
                    "qty": qty,
                    "cancelled": False,
                    "comment": str(record.get("Комментарий_сценария") or "")[:1000],
                }
            )
            finished = int(_number(record.get("Остаток_ГП_шт")))
            film = _number(record.get("Остаток_пленки_кг"), None)
            stock = {"sku": sku_id, "finished_pcs": finished, "film_kg": film}
            if sku_id in stocks and stocks[sku_id] != stock:
                raise ValueError("Неоднозначный повторяющийся остаток одного SKU")
            stocks[sku_id] = stock
        except (ValueError, TypeError, ValidationError) as error:
            field = (
                "ID_Заказа"
                if "Повторный ID" in str(error)
                else "Заказ_шт"
                if "Количество" in str(error)
                else "Код_SKU"
            )
            col = headers.index(field) + 1 if field in headers else 1
            warnings.append(
                {
                    "path": "/file",
                    "sheet": order_sheet.title,
                    "row": row_num,
                    "column": get_column_letter(col),
                    "message": str(error),
                }
            )
    teams = []
    team_sheet = sheets["Штат_и_ограничения"]
    rows = team_sheet.iter_rows(values_only=True)
    for header_index, header in enumerate(rows, 1):
        if "Участок" in header:
            break
    else:
        raise ImportFailure(
            [
                {
                    "path": "/file",
                    "sheet": team_sheet.title,
                    "row": None,
                    "column": None,
                    "message": "Не найден заголовок Участок",
                }
            ]
        )
    headers = [str(cell).strip() if cell is not None else "" for cell in header]
    for row_num, row in enumerate(rows, header_index + 1):
        record = dict(zip(headers, row))
        area_name = record.get("Участок")
        if not area_name or (record.get("Штат_муж") is None and record.get("Штат_жен") is None):
            continue
        if str(area_name).upper().startswith("ИТОГО"):
            continue
        area_label = str(area_name)
        area = _area(area_label)
        men, women = int(_number(record.get("Штат_муж"))), int(_number(record.get("Штат_жен")))
        for field in ("Штат_муж", "Штат_жен", "Отсутствуют_муж", "Отсутствуют_жен"):
            if str(record.get(field)).startswith("="):
                warnings.append(
                    {
                        "path": "/file",
                        "sheet": team_sheet.title,
                        "row": row_num,
                        "column": get_column_letter(headers.index(field) + 1),
                        "message": "Введите число вместо формулы",
                    }
                )
        if _number(record.get("Отсутствуют_муж")) > men or _number(record.get("Отсутствуют_жен")) > women:
            warnings.append(
                {
                    "path": "/file",
                    "sheet": team_sheet.title,
                    "row": row_num,
                    "column": None,
                    "message": "Число отсутствующих больше штата",
                }
            )
        team_id = f"team-{area}-{row_num}"
        teams.append(
            {
                "team_id": team_id,
                "area": area,
                "shift": "2" if "2 смена" in str(record.get("Смена")) else "1",
                "men": men,
                "women": women,
                "absent_men": int(_number(record.get("Отсутствуют_муж"))),
                "absent_women": int(_number(record.get("Отсутствуют_жен"))),
                "transfer_rule": str(record.get("Куда_можно_перебрасывать") or ""),
            }
        )
    for sheet, records in ((sku_sheet, skus), (order_sheet, orders), (team_sheet, teams)):
        if not records:
            warnings.append(
                {
                    "path": "/file",
                    "sheet": sheet.title,
                    "row": None,
                    "column": None,
                    "message": "Не найдено строк данных. Проверьте заголовки и заполнение листа",
                }
            )
    payload = {
        "skus": skus,
        "orders": orders,
        "stocks": list(stocks.values()),
        "machines": list(machines.values()),
        "teams": teams,
        "outages": [],
        "absences": [],
        "supplies": [],
        "locks": [],
        "settings": {"useful_min": 390, "hire_limit": 20},
    }
    try:
        inputs = Inputs.model_validate(payload)
    except ValidationError as error:
        for issue in error.errors():
            warnings.append(
                {
                    "path": "/" + "/".join(str(part) for part in issue["loc"]),
                    "sheet": None,
                    "row": None,
                    "column": None,
                    "message": issue["msg"],
                }
            )
        inputs = None
    if warnings or inputs is None:
        raise ImportFailure(
            warnings
            or [
                {
                    "path": "/file",
                    "sheet": None,
                    "row": None,
                    "column": None,
                    "message": "Не удалось проверить книгу",
                }
            ]
        )
    workbook.close()
    return inputs, hashlib.sha256(content).hexdigest()
