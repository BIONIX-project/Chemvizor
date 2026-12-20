"""Учебный расчёт без доступа к репозиториям и рабочим книгам."""

from pydantic import Field

from app.domain.models import Inputs, Model, PreviewRequest, Result
from app.domain.planner import calculate


class PracticeOrder(Model):
    qty: int = Field(strict=True, ge=120, le=1200)


def practice_plan(order: PracticeOrder) -> Result:
    """Каждый запрос создаёт независимую смену. Из формы принимаем только тираж."""
    area = "Полиэтилен"
    inputs = Inputs.model_validate(
        {
            "skus": [
                {
                    "sku": "DEMO",
                    "name": "Пакет",
                    "area": area,
                    "primary": "Ст1",
                    "alternatives": [],
                    "requires_scan": False,
                    "pcs_per_pallet": 120,
                    "rate_per_min": 6,
                    "film_g": 10,
                    "crew_size": 2,
                    "crew_rule": "1 м + 1 ж",
                }
            ],
            "orders": [
                {
                    "order_id": "TR-01",
                    "customer": "Учебный клиент",
                    "sku": "DEMO",
                    "priority": "wholesale",
                    "ship_date": "2026-12-11",
                    "truck_confirmed": True,
                    "qty": order.qty,
                    "cancelled": False,
                    "comment": "",
                }
            ],
            "stocks": [{"sku": "DEMO", "finished_pcs": 60, "film_kg": 100}],
            "machines": [{"machine_id": "Ст1", "area": area, "scanner": True}],
            "teams": [
                {
                    "team_id": "team",
                    "area": area,
                    "shift": "1 смена",
                    "men": 1,
                    "women": 1,
                    "absent_men": 0,
                    "absent_women": 0,
                    "transfer_rule": "",
                }
            ],
            "settings": {"useful_min": 420, "hire_limit": 20},
            "outages": [],
            "absences": [],
            "supplies": [],
            "locks": [],
        }
    )
    request = PreviewRequest.model_validate(
        {
            "dataset_id": "practice",
            "base_version": 0,
            "start_date": "2026-12-10",
            "days": 2,
            "as_of": "2026-12-10T07:30:00+03:00",
            "changes": [],
        }
    )
    return calculate(inputs, request)
