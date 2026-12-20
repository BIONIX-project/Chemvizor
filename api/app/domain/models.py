import re
from datetime import date, datetime
from decimal import Decimal
from typing import Annotated, Literal

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, PlainSerializer

Number = Annotated[Decimal, PlainSerializer(float, return_type=float, when_used="json")]

RESOURCE_PATTERN = re.compile(r"^[0-9a-f]{8}-[0-9a-f]{4}-[45][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$")
ResourceId = Annotated[str, Field(pattern=RESOURCE_PATTERN.pattern)]
Id = Annotated[str, Field(min_length=1, max_length=80)]
Nonnegative = Annotated[int, Field(ge=0)]
Positive = Annotated[int, Field(gt=0)]


class Model(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False, str_max_length=32767)


class UserPublic(Model):
    id: Id
    login: str
    role: Literal["viewer", "planner", "admin"]


class SessionResponse(Model):
    user: UserPublic
    csrf_token: str
    session_id: ResourceId | None = None
    idle_seconds: int | None = None


class Sku(Model):
    sku: Id
    name: str
    area: Id
    primary: Id
    alternatives: list[Id]
    requires_scan: bool | None
    pcs_per_pallet: Positive
    rate_per_min: Number = Field(gt=0)
    film_g: Number = Field(ge=0)
    crew_size: Positive
    crew_rule: str


class Order(Model):
    period_start: date | None = None
    demand_id: Id | None = None
    rate_cap: float | None = Field(default=None, gt=0, allow_inf_nan=False)
    order_id: Id
    sku: Id
    customer: str = Field(min_length=1, max_length=1000)
    priority: Literal["network", "wholesale", "stock"]
    ship_date: date
    truck_confirmed: bool | None
    qty: Positive = Field(le=10**12)
    cancelled: bool
    comment: str = Field(max_length=1000)


class Stock(Model):
    sku: Id
    finished_pcs: Nonnegative
    film_kg: Number | None = Field(ge=0)


class Machine(Model):
    machine_id: Id
    area: Id
    scanner: bool | None


class Team(Model):
    team_id: Id
    area: Id
    shift: str
    men: Nonnegative
    women: Nonnegative
    absent_men: Nonnegative
    absent_women: Nonnegative
    transfer_rule: str


class Outage(Model):
    machine_id: Id
    start: AwareDatetime
    end: AwareDatetime
    reason: str


class Absence(Model):
    hire_men_cap: Nonnegative | None = None
    hire_women_cap: Nonnegative | None = None
    team_id: Id
    date: date
    absent_men: Nonnegative
    absent_women: Nonnegative


class Supply(Model):
    sku: Id
    kind: Literal["jar", "lid", "box", "tablet"]
    available_pcs: Nonnegative | None
    per_unit: Positive
    ready_at: AwareDatetime | None
    press_sku: Id | None = None
    prep_per_hour: Positive | None = None
    prep_men: Nonnegative = 0
    prep_women: Nonnegative = 0


class Lock(Model):
    order_id: Id
    machine_id: Id
    start: AwareDatetime
    end: AwareDatetime
    qty: Positive


class Settings(Model):
    useful_min: int = Field(ge=390, le=420)
    hire_limit: int = Field(ge=20, le=22)


class Inputs(Model):
    closed_days: list[date] | None = None
    catalog_version: int | None = None
    skus: list[Sku]
    orders: list[Order]
    stocks: list[Stock]
    machines: list[Machine]
    teams: list[Team]
    outages: list[Outage]
    absences: list[Absence]
    supplies: list[Supply]
    locks: list[Lock]
    settings: Settings


class PutOrder(Model):
    op: Literal["put_order"]
    value: Order


class PutStock(Model):
    op: Literal["put_stock"]
    value: Stock


class PutAbsence(Model):
    op: Literal["put_absence"]
    value: Absence


class PutSupply(Model):
    op: Literal["put_supply"]
    value: Supply


class SetLocks(Model):
    op: Literal["set_locks"]
    value: list[Lock]


class SetOutages(Model):
    op: Literal["set_outages"]
    value: list[Outage]


class SetSettings(Model):
    op: Literal["set_settings"]
    value: Settings


Change = Annotated[
    PutOrder | PutStock | PutAbsence | PutSupply | SetLocks | SetOutages | SetSettings,
    Field(discriminator="op"),
]


class PreviewRequest(Model):
    strategy: Literal["deadline", "output", "labor"] | None = None
    dataset_id: Id
    base_version: Nonnegative
    start_date: date
    days: int = Field(ge=1, le=366)
    as_of: AwareDatetime
    changes: list[Change] = Field(max_length=10000)


class Issue(Model):
    path: str
    sheet: str | None
    row: int | None
    column: str | None
    message: str


class ImportCounts(Model):
    skus: Nonnegative
    orders: Nonnegative
    teams: Nonnegative


class ImportRecord(Model):
    dataset_id: Id
    filename: str
    created_at: datetime
    latest_version: int
    counts: ImportCounts
    warnings: list[Issue]


class Need(Model):
    order_id: Id
    allocated_pcs: Nonnegative
    produce_pcs: Nonnegative
    pallets: float
    runtime_min: float
    film_kg: float
    film_left_kg: float | None
    scheduled_pcs: Nonnegative
    unplanned_pcs: Nonnegative


class Job(Model):
    job_id: Id
    order_id: Id
    area: Id
    machine_id: Id
    shift: str
    start: datetime
    end: datetime
    qty: Positive
    operation: Literal["production", "press", "prep"]
    locked: bool


class People(Model):
    men: Nonnegative
    women: Nonnegative


class Staff(Model):
    area: Id
    shift: str
    start: datetime
    end: datetime
    required: People
    own: People
    incoming: People
    outgoing: People
    hired: People
    missing: People


class Transfer(Model):
    from_team: Id
    to_area: Id
    start: datetime
    end: datetime
    people: People


class Hire(Model):
    area: Id
    start: datetime
    end: datetime
    hours: Literal[8, 10, 12]
    people: People


class Conflict(Model):
    code: str
    severity: Literal["warning", "blocking"]
    order_id: Id | None
    machine_id: Id | None
    area: Id | None
    message: str
    missing: float | None
    unit: Literal["pcs", "kg", "people", "min"] | None
    action: str


class Difference(Model):
    entity: Literal["order", "job", "staff", "hire", "conflict"]
    key: str
    before: str | None
    after: str | None


class Result(Model):
    status: Literal["feasible", "partial"]
    needs: list[Need]
    jobs: list[Job]
    staff: list[Staff]
    transfers: list[Transfer]
    hires: list[Hire]
    conflicts: list[Conflict]
    diff: list[Difference]


class PreviewResponse(Model):
    preview_id: Id
    expires_at: datetime
    dataset_id: Id
    base_version: int
    inputs: Inputs
    result: Result


class Summary(Model):
    plan_id: Id
    dataset_id: Id
    version: int
    created_at: datetime
    author: str
    note: str


class Plan(Summary):
    request: PreviewRequest
    inputs: Inputs
    result: Result
    rules_version: str


class ErrorIssue(Model):
    path: str
    sheet: str | None = None
    row: int | None = None
    column: str | None = None
    message: str


class ErrorBody(Model):
    code: str
    message: str
    request_id: str
    current_version: int | None = None
    issues: list[ErrorIssue]


class ErrorResponse(Model):
    error: ErrorBody
