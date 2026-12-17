export type User = {
  user: { id: string; login: string; role: "admin" | "planner" | "viewer" };
  csrf_token: string;
};
export type Order = {
  order_id: string;
  sku: string;
  customer: string;
  priority: "network" | "stock" | "wholesale";
  ship_date: string;
  truck_confirmed: boolean | null;
  qty: number;
  cancelled: boolean;
  comment: string;
};
export type Stock = {
  sku: string;
  finished_pcs: number;
  film_kg: number | null;
};
export type Sku = {
  sku: string;
  name: string;
  area: string;
  primary: string;
  alternatives: string[];
  requires_scan: boolean | null;
  pcs_per_pallet: number;
  rate_per_min: number;
  film_g: number;
  crew_size: number;
  crew_rule: string;
};
export type Absence = {
  team_id: string;
  date: string;
  absent_men: number;
  absent_women: number;
};
type Team = Omit<Absence, "date"> & {
  area: string;
  shift: string;
  men: number;
  women: number;
  transfer_rule: string;
};
export type Interval = { start: string; end: string };
export type Outage = Interval & { machine_id: string; reason: string };
export type Lock = Interval & {
  machine_id: string;
  order_id: string;
  qty: number;
};
export type Supply = {
  sku: string;
  kind: "jar" | "lid" | "box" | "tablet";
  available_pcs: number | null;
  per_unit: number;
  ready_at: string | null;
};
export type Inputs = {
  orders: Order[];
  stocks: Stock[];
  skus: Sku[];
  teams: Team[];
  outages: Outage[];
  locks: Lock[];
  absences: Absence[];
  supplies: Supply[];
  machines: { machine_id: string; area: string; scanner: boolean | null }[];
  settings: { useful_min: number; hire_limit: number };
};
type Ops = {
  put_order: Order;
  put_stock: Stock;
  put_absence: Absence;
  put_supply: Supply;
  set_locks: Lock[];
  set_outages: Outage[];
  set_settings: Inputs["settings"];
};
export type Change = { [K in keyof Ops]: { op: K; value: Ops[K] } }[keyof Ops];
export type RequestBody = {
  dataset_id: string;
  base_version: number;
  start_date: string;
  days: number;
  as_of: string;
  changes: Change[];
};
export type People = { men: number; women: number };
export type Result = {
  status: "partial" | "feasible";
  needs: {
    order_id: string;
    allocated_pcs: number;
    produce_pcs: number;
    pallets: number;
    runtime_min: number;
    film_kg: number;
    film_left_kg: number | null;
    scheduled_pcs: number;
    unplanned_pcs: number;
  }[];
  jobs: (Lock & {
    job_id: string;
    area: string;
    shift: string;
    operation: "production" | "press" | "prep";
    locked: boolean;
  })[];
  staff: (Interval & {
    area: string;
    shift: string;
    own: People;
    incoming: People;
    outgoing: People;
    hired: People;
    required: People;
    missing: People;
  })[];
  transfers: (Interval & {
    from_team: string;
    to_area: string;
    people: People;
  })[];
  hires: (Interval & { area: string; hours: 8 | 10 | 12; people: People })[];
  conflicts: {
    code: string;
    severity: "blocking" | "warning";
    order_id: string | null;
    machine_id: string | null;
    area: string | null;
    message: string;
    missing: number | null;
    unit: "pcs" | "kg" | "people" | "min" | null;
    action: string;
  }[];
  diff: {
    entity: "order" | "job" | "staff" | "hire" | "conflict";
    key: string;
    before: string | null;
    after: string | null;
  }[];
};
export type Preview = {
  preview_id: string;
  expires_at: string;
  dataset_id: string;
  base_version: number;
  inputs: Inputs;
  result: Result;
};
export type Summary = {
  plan_id: string;
  dataset_id: string;
  version: number;
  created_at: string;
  author: string;
  note: string;
};
export type Plan = Summary & {
  request: RequestBody;
  inputs: Inputs;
  result: Result;
  rules_version: string;
};
export type Book = {
  dataset_id: string;
  filename: string;
  latest_version: number;
  created_at: string;
  counts: { orders: number; skus: number; teams: number };
  warnings: Issue[];
};
export type Issue = {
  path: string;
  sheet: string | null;
  row: number | null;
  column: string | null;
  message: string;
};
export const describe = (i: Issue) =>
  [i.sheet, i.row, i.column, i.path, i.message].filter(Boolean).join(" · ");
export const demo = import.meta.env.DEV && import.meta.env.MODE === "demo";
export class Failure extends Error {
  constructor(
    public status: number,
    message: string,
    public code = "",
    public issues: Issue[] = [],
    public retryAfter = 0,
  ) {
    super(message);
  }
}
/** Транспорт не повторяет записи. Ключ намерения живёт у вызывающей формы. */
export async function api<T>(
  path: string,
  session?: User,
  body?: unknown,
  key?: string,
): Promise<T> {
  if (import.meta.env.DEV && import.meta.env.MODE === "demo")
    return (await import("./mock")).mock(
      path,
      session,
      body,
      key,
    ) as Promise<T>;
  const headers = new Headers();
  if (key) headers.set("Idempotency-Key", key);
  if (session && body !== undefined)
    headers.set("X-CSRF-Token", session.csrf_token);
  const file = body instanceof FormData;
  const empty = path === "/auth/logout";
  if (!empty && !file && body !== undefined)
    headers.set("Content-Type", "application/json");
  const r = await fetch("/api/v1" + path, {
    method: body === undefined ? "GET" : "POST",
    headers,
    body: empty ? undefined : file ? body : JSON.stringify(body),
    credentials: "same-origin",
    signal: AbortSignal.timeout(45000),
  });
  if (!r.ok) {
    const e = (await r.json().catch(() => null))?.error;
    const retry = r.headers.get("Retry-After") || "60";
    const wait = Math.max(
      1,
      Number(retry) || Math.ceil((Date.parse(retry) - Date.now()) / 1000) || 60,
    );
    throw new Failure(
      r.status,
      [
        e?.message || "Сервис временно недоступен",
        ...(e?.issues || []).map(describe),
        e?.current_version != null ? "Текущая версия " + e.current_version : "",
        r.status === 429 ? "Повторите через " + wait + " с" : "",
        e?.request_id ?? r.headers.get("X-Request-ID"),
      ]
        .filter(Boolean)
        .join("\n"),
      e?.code,
      e?.issues,
      r.status === 429 ? wait : 0,
    );
  }
  if (path.endsWith("/export")) {
    if (!r.headers.get("content-type")?.includes("spreadsheetml"))
      throw Error("Получен неверный формат выгрузки");
    return (await r.blob()) as T;
  }
  return r.status === 204 ? (undefined as T) : r.json();
}
export function mergeChanges(old: Change[], changes: Change[]) {
  const key = (c: Change) => {
    switch (c.op) {
      case "put_order":
        return c.op + c.value.order_id;
      case "put_stock":
        return c.op + c.value.sku;
      case "put_absence":
        return c.op + c.value.team_id + c.value.date;
      case "put_supply":
        return JSON.stringify([c.op, c.value.sku, c.value.kind]);
      default:
        return c.op;
    }
  };
  return [...new Map([...old, ...changes].map((c) => [key(c), c])).values()];
}
export function edited(inputs: Inputs, changes: Change[]) {
  const i = structuredClone(inputs);
  for (const c of changes)
    switch (c.op) {
      case "put_order":
        i.orders = [
          ...i.orders.filter((o) => o.order_id !== c.value.order_id),
          c.value,
        ];
        break;
      case "put_stock":
        i.stocks = [...i.stocks.filter((s) => s.sku !== c.value.sku), c.value];
        break;
      case "put_supply":
        i.supplies = [
          ...i.supplies.filter(
            (s) => s.sku !== c.value.sku || s.kind !== c.value.kind,
          ),
          c.value,
        ];
        break;
      case "put_absence":
        i.absences = [
          ...i.absences.filter(
            (a) => a.date !== c.value.date || a.team_id !== c.value.team_id,
          ),
          c.value,
        ];
        break;
      case "set_locks":
        i.locks = c.value;
        break;
      case "set_outages":
        i.outages = c.value;
        break;
      case "set_settings":
        i.settings = c.value;
    }
  return i;
}
