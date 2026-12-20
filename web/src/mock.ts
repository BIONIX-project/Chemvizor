import { moveError } from "./jobMove";
import {
  edited,
  Failure,
  type Inputs,
  type Book,
  type Result,
  type Plan,
  type Preview,
  type RequestBody,
  type User,
} from "./api";
import seed from "./seed.json";
type Row = unknown[];
const id = () => crypto.randomUUID();
const now = () =>
  new Date(Date.now() + 10800000).toISOString().slice(0, 19) + "+03:00";
const excel =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const str = (v: unknown) => String(v ?? "").trim();
const area = (v: unknown) =>
  str(v)
    .replace(/ \(.*/, "")
    .replace(/Мешки.*/, "Мешки")
    .replace(/Участок.*паст/, "Пасты");
/** Только для тестового формата. Формулы не выполняются, поля итогов игнорируются. */
function normalize([products, orders, teams]: Row[][]): Inputs {
  const skus = products.map((r) => ({
    sku: str(r[0]),
    name: str(r[1]),
    area: area(r[2]),
    primary: str(r[3]),
    alternatives: str(r[4])
      .split(" (")[0]
      .split(", ")
      .filter((x) => x !== "Нет" && x),
    requires_scan: r[5] === "Да",
    pcs_per_pallet: Number(r[9]),
    rate_per_min: Number(r[10]),
    crew_size: Number(r[13]),
    crew_rule: str(r[14]),
    film_g: Number(r[15]),
  }));
  const machines = [
    ...new Map(
      skus.flatMap((s) =>
        [s.primary, ...s.alternatives].map(
          (machine_id) =>
            [
              machine_id,
              { machine_id, area: s.area, scanner: machine_id !== "Ст3" },
            ] as const,
        ),
      ),
    ).values(),
  ];
  const keys = new Set<string>();
  const balances = new Map<string, string>();
  for (const [j, row] of orders.entries()) {
    const value = JSON.stringify([row[7], row[11]]);
    if (balances.has(str(row[4])) && balances.get(str(row[4])) !== value)
      throw new Failure(422, "Разные остатки SKU в строке " + (j + 5));
    balances.set(str(row[4]), value);
  }
  return {
    skus,
    machines,
    orders: orders.map((r, j) => {
      if (
        !skus.some((s) => s.sku === r[4]) ||
        keys.has(str(r[0])) ||
        !(Number(r[6]) > 0) ||
        !Number.isInteger(Number(r[6])) ||
        Number(r[7]) < 0 ||
        Number(r[11]) < 0 ||
        !Number.isFinite(Date.parse(str(r[1])))
      )
        throw new Failure(
          422,
          "Заказы_и_остатки · строка " +
            (j + 5) +
            " · проверьте SKU, количество и уникальность ID",
        );
      keys.add(str(r[0]));
      return {
        order_id: str(r[0]),
        sku: str(r[4]),
        ship_date:
          r[1] instanceof Date ? r[1].toISOString().slice(0, 10) : str(r[1]),
        customer: str(r[2]),
        qty: Number(r[6]),
        priority: str(r[3]).startsWith("1") ? "network" : "wholesale",
        cancelled: false,
        truck_confirmed: null,
        comment: str(r[14]),
      };
    }),
    stocks: orders
      .filter((r, j) => orders.findIndex((t) => t[4] === r[4]) === j)
      .map((r) => ({
        sku: str(r[4]),
        finished_pcs: Number(r[7]),
        film_kg: r[11] == null ? null : Number(r[11]),
      })),
    teams: teams.map((r, j) => ({
      team_id: "t" + j,
      area: area(r[0]),
      shift: str(r[1]),
      men: Number(r[2]),
      women: Number(r[3]),
      absent_men: Number(r[4]),
      absent_women: Number(r[5]),
      transfer_rule: str(r[9]),
    })),
    outages: [],
    locks: [],
    absences: [],
    supplies: [],
    settings: { useful_min: 390, hire_limit: 20 },
  };
}
type Data = { dataset: Book; inputs: Inputs; plans: Plan[] };
function make(inputs: Inputs, filename: string): Data {
  return {
    inputs,
    dataset: {
      dataset_id: id(),
      filename,
      created_at: now(),
      latest_version: 0,
      counts: {
        orders: inputs.orders.length,
        skus: inputs.skus.length,
        teams: inputs.teams.length,
      },
      warnings: [],
    },
    plans: [],
  };
}
const data = [make(normalize(seed), "Dataset_BIONIX_anonymized.xlsx")];
const previews = new Map<string, Preview & { request: RequestBody }>();
const replies = new Map<string, unknown>();
let current: User | undefined =
  typeof location !== "undefined" && location.pathname === "/login"
    ? undefined
    : {
        user: { id: "demo", login: "Артем", role: "planner" },
        csrf_token: "demo",
      };
/** Упрощённая имитация сервера для проверки экранов. Не реализует технологические зависимости. */
export function simulate(i: Inputs, q: RequestBody, prev?: Result): Result {
  const r: Result = {
    status: "feasible",
    needs: [],
    jobs: [],
    staff: [],
    hires: [],
    transfers: [],
    conflicts: [],
    diff: [],
  };
  const stock = structuredClone(i.stocks);
  const at = (d: string, h: number) =>
    new Date(Date.parse(d + "T00:00:00Z") + h * 3600000)
      .toISOString()
      .slice(0, 19) + "+03:00";
  const dates = Array.from({ length: q.days }, (_, j) =>
    at(q.start_date, j * 24).slice(0, 10),
  );
  for (const o of i.orders
    .filter((o) => !o.cancelled)
    .sort(
      (a, b) =>
        ["network", "wholesale", "stock"].indexOf(a.priority) -
          ["network", "wholesale", "stock"].indexOf(b.priority) ||
        a.ship_date.localeCompare(b.ship_date),
    )) {
    const s = i.skus.find((s) => s.sku === o.sku)!;
    const t = stock.find((t) => t.sku === s.sku);
    if (!t) throw new Failure(422, "Задайте остатки " + s.sku);
    const allocated = Math.min(o.qty, t.finished_pcs);
    t.finished_pcs -= allocated;
    const n = o.qty - allocated;
    let left = n;
    for (const d of dates)
      for (const h of [8, 16])
        for (const machine_id of [s.primary, ...s.alternatives]) {
          if (
            !left ||
            d > o.ship_date ||
            (s.requires_scan && machine_id === "Ст3")
          )
            continue;
          const used =
            r.jobs
              .filter(
                (j) =>
                  j.machine_id === machine_id &&
                  j.start.startsWith(d) &&
                  j.shift === (h === 8 ? "1" : "2"),
              )
              .at(-1)?.end || at(d, h);
          const start = used;
          const room =
            (Date.parse(at(d, h + i.settings.useful_min / 60)) -
              Date.parse(start)) /
            60000;
          const qty = Math.min(
            left,
            Math.floor(room * s.rate_per_min),
            s.film_g ? Math.floor(((t.film_kg ?? 0) * 1000) / s.film_g) : left,
          );
          if (qty <= 0) continue;
          const end = at(
            d,
            (Date.parse(start) - Date.parse(at(d, 0))) / 3600000 +
              Math.ceil((qty * 60) / s.rate_per_min) / 3600,
          );
          if (
            i.outages.some(
              (x) =>
                x.machine_id === machine_id &&
                Date.parse(x.start) < Date.parse(end) &&
                Date.parse(x.end) > Date.parse(start),
            )
          )
            continue;
          r.jobs.push({
            job_id: id(),
            order_id: o.order_id,
            machine_id,
            area: s.area,
            shift: h === 8 ? "1" : "2",
            start,
            end,
            qty,
            operation: "production",
            locked: false,
          });
          left -= qty;
          if (t.film_kg != null)
            t.film_kg = Math.max(0, t.film_kg - (qty * s.film_g) / 1000);
        }
    r.needs.push({
      order_id: o.order_id,
      allocated_pcs: allocated,
      produce_pcs: n,
      pallets: n / s.pcs_per_pallet,
      runtime_min: n / s.rate_per_min,
      film_kg: (n * s.film_g) / 1000,
      film_left_kg: t.film_kg,
      scheduled_pcs: n - left,
      unplanned_pcs: left,
    });
    if (left)
      r.conflicts.push({
        code:
          s.film_g && (t.film_kg ?? 0) * 1000 < s.film_g
            ? "MATERIAL_SHORTAGE"
            : "NO_CAPACITY",
        severity: "blocking",
        order_id: o.order_id,
        machine_id: s.primary,
        area: s.area,
        message: "Часть заказа не размещена",
        missing: left,
        unit: "pcs",
        action:
          s.film_g && (t.film_kg ?? 0) * 1000 < s.film_g
            ? "Пополните запас плёнки"
            : "Проверьте сроки и простои",
      });
  }
  // В демо переносим только целые рассчитанные партии. Сначала освобождаем
  // их прежние интервалы, затем проверяем итоговое размещение до расчёта людей.
  const reservations = i.locks.map((slot) => {
    const job = r.jobs.find(
      (j) =>
        !j.locked &&
        j.order_id === slot.order_id &&
        j.qty === slot.qty &&
        dates.includes(slot.start.slice(0, 10)) &&
        Date.parse(j.end) - Date.parse(j.start) ===
          Date.parse(slot.end) - Date.parse(slot.start),
    );
    if (!job) return undefined;
    const source = { ...job };
    Object.assign(job, slot, {
      locked: true,
      shift: slot.start.slice(11, 13) < "16" ? "1" : "2",
      area:
        i.machines.find((m) => m.machine_id === slot.machine_id)?.area ??
        job.area,
    });
    return { source, slot, job };
  });
  const unsupported = reservations.some(
    (x) => !x || moveError(i, r.jobs, x.source, x.slot, q.as_of),
  );
  if (unsupported) {
    for (const x of reservations) if (x) Object.assign(x.job, x.source);
  }
  for (const date of dates)
    for (const t of i.teams) {
      const a =
        i.absences.find((a) => a.date === date && a.team_id === t.team_id) ?? t;
      const own = {
        men: t.men - a.absent_men,
        women: t.women - a.absent_women,
      };
      const h = t.shift.startsWith("2") ? 16 : 8;
      const start = at(date, h),
        end = at(date, h + 8);
      const jobs = r.jobs.filter(
        (j) => j.area === t.area && j.start >= start && j.start < end,
      );
      const required = { men: 0, women: 0 };
      for (const j of new Map(jobs.map((j) => [j.machine_id, j])).values()) {
        const s = i.skus.find(
          (s) => s.sku === i.orders.find((o) => o.order_id === j.order_id)?.sku,
        )!;
        const m = Number(s.crew_rule.match(/(\d+)\s*м/)?.[1] ?? 0);
        required.men += m;
        required.women += Math.max(0, s.crew_size - m);
      }
      if (jobs.length && t.area === "Полиэтилен") required.women++;
      const hired = {
        men: Math.max(0, required.men - own.men),
        women: Math.max(0, required.women - own.women),
      };
      const zero = { men: 0, women: 0 };
      const used = r.hires
        .filter((x) => x.start === start)
        .reduce((n, x) => n + x.people.men + x.people.women, 0);
      const available = Math.max(0, i.settings.hire_limit - used);
      const missing = {
        men: Math.max(0, hired.men - available),
        women: Math.max(0, hired.women - Math.max(0, available - hired.men)),
      };
      hired.men -= missing.men;
      hired.women -= missing.women;
      if (missing.men + missing.women)
        r.conflicts.push({
          code: "HIRE_LIMIT",
          severity: "blocking",
          order_id: null,
          machine_id: null,
          area: t.area,
          message: "Недостаточно людей " + date + " · " + t.shift,
          missing: missing.men + missing.women,
          unit: "people",
          action: "Согласуйте перенос заказа",
        });
      r.staff.push({
        area: t.area,
        shift: t.shift,
        start,
        end,
        required,
        own,
        hired,
        missing,
        incoming: zero,
        outgoing: zero,
      });
      if (hired.men + hired.women)
        r.hires.push({ area: t.area, start, end, hours: 8, people: hired });
    }
  // Тестовый транспорт не должен подтверждать необработанные ограничения.
  if (unsupported || i.supplies.length)
    r.conflicts.push({
      code: "DATA_MISSING",
      severity: "blocking",
      order_id: null,
      machine_id: null,
      area: null,
      message:
        "Демо поддерживает только перенос целых партий в пределах расчётного периода без дополнительных материалов",
      missing: null,
      unit: null,
      action: "Повторите расчёт после подключения производственного сервера",
    });
  if (r.conflicts.length) r.status = "partial";
  if (prev) {
    const lines = (v: Result) =>
      new Map([
        ...v.needs.map(
          (n) =>
            [
              n.order_id,
              n.produce_pcs +
                " шт. · " +
                v.jobs
                  .filter((j) => j.order_id === n.order_id)
                  .map((j) => j.machine_id + " " + j.start.slice(11, 16))
                  .join(", "),
            ] as const,
        ),
        ...v.staff.map(
          (t) =>
            [
              t.area + " " + t.start.slice(0, 16),
              t.own.men +
                " м / " +
                t.own.women +
                " ж · наём " +
                t.hired.men +
                " м / " +
                t.hired.women +
                " ж",
            ] as const,
        ),
      ]);
    const vOrder = (k: string) => i.orders.some((o) => o.order_id === k);
    const a = lines(prev),
      b = lines(r);
    for (const key of new Set([...a.keys(), ...b.keys()]))
      if (a.get(key) !== b.get(key))
        r.diff.push({
          entity: vOrder(key) ? "order" : "staff",
          key,
          before: a.get(key) ?? null,
          after: b.get(key) ?? null,
        });
  }
  return r;
}
export async function mock(
  path: string,
  user?: User,
  body?: unknown,
  key?: string,
): Promise<unknown> {
  if (path === "/training/calculate") {
    const qty = (body as {qty: number}).qty - 60;
    const runtime = qty / 6;
    const end = new Date(Date.UTC(2026, 11, 10, 8) + runtime * 60000);
    return {
      needs: [{allocated_pcs:60, produce_pcs:qty, scheduled_pcs:qty, unplanned_pcs:0, runtime_min:runtime}],
      jobs: [{job_id:"demo", machine_id:"Ст1", qty, start:"2026-12-10T08:00", end:end.toISOString()}],
    };
  }
  if (path === "/auth/login") {
    const login = (body as { login: string }).login;
    return (current = {
      user: {
        login,
        id: "demo",
        role: login === "viewer" ? "viewer" : "planner",
      },
      csrf_token: "demo",
    });
  }
  if (!current) throw new Failure(401, "Войдите в систему");
  if (path === "/auth/me") return current;
  if (path === "/auth/logout") {
    current = undefined;
    return;
  }
  if (body && user?.user.role === "viewer")
    throw new Failure(403, "Только просмотр");
  if (key && replies.has(key)) return replies.get(key);
  if (path === "/imports" && !body)
    return { items: data.map((d) => d.dataset) };
  if (path === "/imports") {
    const f = (body as FormData).get("file") as File;
    const { default: read } = await import("read-excel-file/browser");
    const sheets = await read(f).catch(() => {
      throw new Failure(415, "Не удалось прочитать XLSX");
    });
    const columns = [
      [
        "Код_SKU",
        "Наименование_позиции",
        "Участок",
        "Основной_станок",
        "Дублирующие_станки",
        "Сканер_ЧЗ",
        null,
        null,
        null,
        "Шт_на_паллете",
        "Скорость_уп_мин",
        null,
        null,
        "Людей_всего",
        "Требование_по_полу",
        "Расход_пленки_г_шт",
      ],
      [
        "ID_Заказа",
        "Дата_отгрузки",
        "Клиент",
        "Приоритет",
        "Код_SKU",
        null,
        "Заказ_шт",
        "Остаток_ГП_шт",
        null,
        null,
        null,
        "Остаток_пленки_кг",
        null,
        null,
        "Комментарий_сценария",
      ],
      [
        "Участок",
        "Смена",
        "Штат_муж",
        "Штат_жен",
        "Отсутствуют_муж",
        "Отсутствуют_жен",
        null,
        null,
        null,
        "Куда_можно_перебрасывать",
      ],
    ];
    const rows = [
      "Справочник_позиций",
      "Заказы_и_остатки",
      "Штат_и_ограничения",
    ].map((name, k) => {
      const sheet = sheets.find((x) => x.sheet === name)?.data;
      if (!sheet) throw new Failure(422, "Отсутствует лист " + name);
      const header = sheet.findIndex((row) =>
        row.map(str).includes(columns[k][0]!),
      );
      if (header < 0) throw new Failure(422, "Не найдены заголовки · " + name);
      const positions = columns[k].map((col) => {
        if (!col) return -1;
        const n = sheet[header].map(str).indexOf(col);
        if (n < 0) throw new Failure(422, name + " · нет поля " + col);
        return n;
      });
      const arr: Row[] = [];
      for (const row of sheet.slice(header + 1)) {
        const values = positions.map((n) => row[n] ?? null);
        if (str(values[0]).startsWith("ИТОГО")) break;
        if (values.every((x) => x === null)) continue;
        if (
          !values[0] ||
          (k === 0 && (!(Number(values[10]) > 0) || !(Number(values[9]) > 0)))
        )
          throw new Failure(422, name + " · проверьте код и нормативы");
        arr.push(values);
      }
      if (!arr.length) throw new Failure(422, "Пустой лист " + name);
      return arr;
    });
    const d = make(normalize(rows), f.name);
    data.unshift(d);
    replies.set(key!, d.dataset);
    return d.dataset;
  }
  if (path.startsWith("/imports/"))
    return data.find((d) => path.endsWith(d.dataset.dataset_id));
  if (path.startsWith("/plans?"))
    return {
      items: data.find((d) => path.endsWith(d.dataset.dataset_id))?.plans ?? [],
    };
  if (path === "/plans/preview") {
    const request = body as RequestBody;
    const d = data.find((d) => d.dataset.dataset_id === request.dataset_id)!;
    if (request.base_version !== d.dataset.latest_version)
      throw new Failure(409, "Новая версия", "VERSION_CONFLICT");
    const inputs = edited(d.plans[0]?.inputs ?? d.inputs, request.changes);
    const p = {
      request,
      inputs,
      dataset_id: request.dataset_id,
      base_version: request.base_version,
      preview_id: id(),
      expires_at: new Date(Date.now() + 900000).toISOString(),
      result: simulate(inputs, request, d.plans[0]?.result),
    };
    previews.set(p.preview_id, p);
    return p;
  }
  if (path === "/plans") {
    const b = body as { preview_id: string; note: string };
    const p = previews.get(b.preview_id)!;
    if (Date.parse(p.expires_at) < Date.now())
      throw new Failure(410, "Время истекло. Пересчитайте план");
    const d = data.find((d) => d.dataset.dataset_id === p.dataset_id)!;
    if (p.base_version !== d.dataset.latest_version)
      throw new Failure(409, "Откройте свежую версию", "VERSION_CONFLICT");
    const plan = {
      ...p,
      plan_id: id(),
      version: ++d.dataset.latest_version,
      author: current.user.login,
      created_at: now(),
      note: b.note,
      rules_version: "demo",
    };
    d.plans.unshift(plan);
    replies.set(key!, plan);
    return plan;
  }
  const plan = data
    .flatMap((d) => d.plans)
    .find((p) => path.split("/")[2] === p.plan_id)!;
  if (!path.endsWith("/export")) return plan;
  const { default: write } = await import("write-excel-file/browser");
  const r = plan.result;
  const label = [
    "ДЕМО",
    plan.version,
    r.status === "partial" ? "С конфликтами" : "Рассчитано",
  ];
  const count = (p: { men: number; women: number }) =>
    p.men + " м / " + p.women + " ж";
  const buffer = await write([
    {
      sheet: "Заказы",
      data: [
        label,
        [
          "Заказ",
          "SKU",
          "Заказано",
          "ГП выделено",
          "К выпуску",
          "Паллеты",
          "Минуты",
          "Плёнка, кг",
          "Не размещено",
          "Комментарий",
        ],
        ...r.needs.map((n) => {
          const o = plan.inputs.orders.find((o) => o.order_id === n.order_id)!;
          return [
            n.order_id,
            o.sku,
            o.qty,
            n.allocated_pcs,
            n.produce_pcs,
            n.pallets,
            n.runtime_min,
            n.film_kg,
            n.unplanned_pcs,
            o.comment,
          ];
        }),
      ],
    },
    {
      sheet: "Смены",
      data: [
        label,
        ["Участок", "Станок", "Смена", "Начало", "Конец", "Заказ", "Шт."],
        ...r.jobs.map((j) => [
          j.area,
          j.machine_id,
          j.shift,
          j.start,
          j.end,
          j.order_id,
          j.qty,
        ]),
      ],
    },
    {
      sheet: "Персонал",
      data: [
        label,
        ["Участок", "Начало", "Конец", "Нужно", "Свои", "Наём", "Дефицит"],
        ...r.staff.map((t) => [
          t.area,
          t.start,
          t.end,
          count(t.required),
          count(t.own),
          count(t.hired),
          count(t.missing),
        ]),
        ["Заявка на наём"],
        ["Участок", "Начало", "Конец", "Часы", "Состав"],
        ...r.hires.map((t) => [
          t.area,
          t.start,
          t.end,
          t.hours,
          count(t.people),
        ]),
      ],
    },
    {
      sheet: "Конфликты",
      data: [
        label,
        ["Заказ", "Причина", "Нехватка", "Единица", "Действие"],
        ...r.conflicts.map((c) => [
          c.order_id,
          c.message,
          c.missing,
          c.unit,
          c.action,
        ]),
      ],
    },
  ]).toArrayBuffer();
  return new Blob([buffer], { type: excel });
}
