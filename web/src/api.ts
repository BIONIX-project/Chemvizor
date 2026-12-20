import type { components } from "./generated";

type Schema = components["schemas"];
export type Interval = { start: string; end: string };
export type User = Schema["SessionResponse"];
export type Order = Schema["Order"];
export type Stock = Schema["Stock-Output"];
export type Sku = Schema["Sku-Output"];
export type Absence = Schema["Absence"];
export type Outage = Schema["Outage"];
export type Lock = Schema["Lock"];
export type Supply = Schema["Supply"];
export type Inputs = Schema["Inputs-Output"];
export type RequestBody = Schema["PreviewRequest-Output"];
export type People = Schema["People"];
export type Result = Schema["Result"];
export type Preview = Schema["PreviewResponse"];
export type Summary = Schema["Summary"];
export type Plan = Schema["Plan"];
export type MonthlyPlan = Schema["MonthlyPlan"];
export type MonthlyLine = Schema["MonthlyLine"];
export type Book = Schema["ImportRecord"];
export type Issue = Schema["Issue"];
export type Change = RequestBody["changes"][number];

export const describe = (i: Issue) =>
  [i.sheet, i.row, i.column, i.path, i.message].filter(Boolean).join(" · ");
export const demo = import.meta.env.DEV && import.meta.env.MODE === "fixture";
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
  if (import.meta.env.DEV && import.meta.env.MODE === "fixture")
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
    mode: "same-origin",
    redirect: "error",
    cache: "no-store",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(45000),
  });
  if (!r.ok) {
    if (r.status === 423) window.dispatchEvent(new Event("bionix-lock"));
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
