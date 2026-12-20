import { useEffect, useRef, useState } from "react";
import { api, type Book, type User, type Order } from "./api";
import type { components } from "./generated";
type Catalog = components["schemas"]["Catalog-Output"];
type Line = {
  row: number;
  month: number;
  qty: number;
  customer: string;
  product: string;
  code: string;
  doc: string;
  due: string;
  sku: string;
  key: string;
  suggest: string[];
  selected: boolean;
  id: string;
  year: number;
  source: string;
  priority: Order["priority"];
};
type Source = {
  name: string;
  digest: string;
  kind: string;
  note: string;
  lines: Line[];
  version: number;
};
type Draft = { content: string; version: number };
type Review = {
  stocks?: Record<string, { pcs: string; film: string }>;
  period?: number;
  even?: boolean;
  remember?: boolean;
  query?: string;
  rows: Line[];
  notes: string[];
  version: number;
  monthly: boolean;
  name: string;
};
const message = (e: unknown) =>
  e instanceof Error ? e.message : "Не удалось выполнить операцию";
const monthName = (n: number) =>
  new Date(2026, n - 1, 1).toLocaleString("ru", { month: "long" });
export function Incoming({
  user,
  files,
  clear,
  standard,
  ready,
  disabled,
}: {
  user: User;
  files: File[];
  clear: () => void;
  standard: (f: File) => void;
  ready: (b: Book) => Promise<void>;
  disabled: boolean;
}) {
  const [state, set] = useState<Review>(),
    [catalog, load] = useState<Catalog>(),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [search, find] = useState(""),
    [month, select] = useState(0),
    [page, jump] = useState(0),
    [even, split] = useState(false),
    [remember, keep] = useState(true),
    [saved, status] = useState("");
  const revision = useRef(-1),
    queue = useRef(Promise.resolve());
  useEffect(() => {
    let alive = true;
    Promise.all([
      api<Catalog>("/catalog", user),
      api<Draft>("/intake/draft", user),
    ])
      .then(([c, d]) => {
        if (!alive) return;
        load(c);
        revision.current = d.version;
        if (d.content) {
          const review: Review = JSON.parse(d.content);
          set(review);
          select(review.period ?? 0);
          find(review.query ?? "");
          keep(review.remember ?? true);
          split(!!review.even);
        }
      })
      .catch((e) => fail(message(e)));
    return () => {
      alive = false;
    };
  }, [user]);
  function update(next?: Review) {
    set(next);
    status("Сохранение…");
    queue.current = queue.current
      .then(async () => {
        const d = await api<Draft>("/intake/draft", user, {
          version: revision.current,
          content: next ? JSON.stringify(next) : "",
        });
        revision.current = d.version;
        status(next ? "Черновик сохранён" : "");
      })
      .catch((e) => {
        status("Черновик не сохранён");
        fail(message(e));
      });
  }
  async function run(fn: () => Promise<void>) {
    wait(true);
    fail("");
    try {
      await fn();
    } catch (e) {
      fail(message(e));
    } finally {
      wait(false);
    }
  }
  async function analyze() {
    const sources: Source[] = [];
    for (const file of files) {
      const f = new FormData();
      f.append("file", file);
      const s = await api<Source>("/intake/analyze", user, f);
      if (s.kind === "standard") {
        if (files.length !== 1) throw Error("Откройте сменную книгу отдельно.");
        standard(file);
        clear();
        return;
      }
      if (!sources.some((x) => x.digest === s.digest)) sources.push(s);
    }
    const monthly = sources.some((s) => s.kind === "monthly");
    if (monthly && sources.some((s) => s.kind === "orders"))
      throw Error(
        "Создайте отдельные планы для прогноза и подтверждённых заказов, чтобы не удвоить выпуск.",
      );
    const rows = sources.flatMap((s) =>
      s.lines.map((x) => ({
        ...x,
        source: s.name,
        year: Number(s.name.match(/20\d\d/)?.[0] ?? new Date().getFullYear()),
        id:
          (monthly ? "M" : "Z") +
          s.digest.slice(0, 12) +
          "-" +
          x.row +
          "-" +
          x.month,
        selected: true,
        priority: monthly ? ("stock" as const) : ("wholesale" as const),
      })),
    );
    if (state?.rows.length) {
      if (!rows.length) {
        fail(sources.map((x) => x.note).join(" "));
        return;
      }
      // Сверяем объёмы по документу, товару и месяцу независимо от перестановки строк.
      const totals = (input: Line[]) => {
        const values = new Map<string, number>();
        for (const x of input) {
          const id = JSON.stringify([
            x.key,
            x.doc,
            x.month,
            x.month ? x.year : x.due,
          ]);
          values.set(id, (values.get(id) ?? 0) + x.qty);
        }
        return values;
      };
      const a = totals(state.rows),
        b = totals(rows);
      const plus = [...b.keys()].filter((k) => !a.has(k)).length,
        minus = [...a.keys()].filter((k) => !b.has(k)).length,
        changed = [...b.keys()].filter(
          (k) => a.has(k) && a.get(k) !== b.get(k),
        ).length;
      if (
        !confirm(
          "Сравнение с черновиком по товарам и срокам. Новых позиций " +
            plus +
            ", изменён объём " +
            changed +
            ", отсутствуют " +
            minus +
            ". Заменить черновик? Сохранённые планы останутся прежними.",
        )
      )
        return;
    }
    const c = await api<Catalog>("/catalog", user);
    if (sources.some((s) => s.version !== c.version))
      throw Error("Справочник изменён. Повторите проверку.");
    load(c);
    jump(0);
    split(false);
    select(rows[0]?.month ?? 0);
    find("");
    clear();
    update({
      monthly,
      period: rows[0]?.month ?? 0,
      remember,
      rows,
      version: c.version,
      name: sources
        .map((x) => x.name)
        .join(" + ")
        .slice(0, 255),
      notes: sources.map((s) => s.name + " · " + s.note),
    });
  }
  const visible = (state?.rows ?? []).filter(
    (x) =>
      (!month || month === x.month) &&
      [x.product, x.customer, x.code, x.doc, x.sku]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const chosen = visible.filter((x) => x.selected);
  function patch(lines: Line[], fields: Partial<Line>) {
    if (!state) return;
    const ids = new Set(lines.map((x) => x.id));
    update({
      ...state,
      rows: state.rows.map((x) => (ids.has(x.id) ? { ...x, ...fields } : x)),
    });
  }
  const invalid = (x: Line) =>
    (x.month > 0 && (x.year < 2000 || x.year > 2100)) ||
    !x.sku ||
    !x.customer.trim() ||
    !Number.isSafeInteger(x.qty) ||
    x.qty <= 0 ||
    (!x.month && !x.due) ||
    !catalog?.inputs.skus.some(
      (y) => y.sku === x.sku && !catalog.archived.includes(x.sku),
    );
  const missing = chosen.filter(invalid).length;
  const duplicate = chosen.some((x, n) =>
    chosen
      .slice(0, n)
      .some(
        (y) =>
          y.source !== x.source &&
          x.customer === y.customer &&
          x.sku === y.sku &&
          x.doc === y.doc &&
          x.month === y.month &&
          x.due === y.due,
      ),
  );
  const codes = [...new Set(chosen.map((x) => x.sku).filter(Boolean))];
  function amounts(code: string) {
    const original = catalog?.inputs.stocks.find((x) => x.sku === code);
    return (
      state?.stocks?.[code] ?? {
        pcs: String(original?.finished_pcs ?? ""),
        film: String(original?.film_kg ?? ""),
      }
    );
  }
  async function create() {
    if (!state) return;
    if (
      duplicate &&
      !confirm("В разных книгах есть похожие строки. Включить обе в расчёт?")
    )
      return;
    const orders: Order[] = chosen.map((x) => ({
      order_id: x.id,
      sku: x.sku,
      customer: x.customer,
      priority: x.priority,
      ship_date: x.month
        ? new Date(Date.UTC(x.year, x.month, 0)).toISOString().slice(0, 10)
        : x.due,
      period_start: x.month
        ? x.year + "-" + String(x.month).padStart(2, "0") + "-01"
        : null,
      demand_id: x.month ? x.id : null,
      qty: x.qty,
      truck_confirmed: null,
      cancelled: false,
      comment: [x.doc ? "Накладная " + x.doc : "", x.source, "стр. " + x.row]
        .join(" ")
        .slice(0, 1000),
    }));
    const aliases = remember
      ? Object.fromEntries(chosen.map((x) => [x.key, x.sku]))
      : {};
    if (remember && chosen.some((x) => aliases[x.key] !== x.sku))
      throw Error(
        "Одному товару назначены разные позиции. Проверьте соответствия.",
      );
    if (
      codes.some((code) => {
        const { pcs, film } = amounts(code);
        return (
          (film !== "" && pcs === "") ||
          Number(pcs) < 0 ||
          !Number.isSafeInteger(Number(pcs)) ||
          Number(film) < 0
        );
      })
    )
      throw Error(
        "Укажите фактический остаток продукции целым числом и проверьте массу плёнки.",
      );
    const b = await api<Book>("/intake/create", user, {
      version: state.version,
      name: state.name,
      stocks: codes
        .filter((code) => state.stocks?.[code] && amounts(code).pcs !== "")
        .map((sku) => ({
          sku,
          finished_pcs: Number(amounts(sku).pcs),
          film_kg: amounts(sku).film === "" ? null : Number(amounts(sku).film),
        })),
      orders,
      aliases,
      even,
    });
    await queue.current;
    await ready(b);
  }
  const products =
    catalog?.inputs.skus.filter((x) => !catalog.archived.includes(x.sku)) ?? [];
  return (
    <div className="intake">
      {!!files.length && (
        <button
          className="primary"
          disabled={!catalog || disabled || busy}
          onClick={() => run(analyze)}
        >
          {busy ? "Проверка…" : "Разобрать заказы и план"} · {files.length}
        </button>
      )}
      {error && <p role="alert">{error}</p>}
      {state && catalog && (
        <>
          <div className="actions">
            <h2>
              {state.monthly ? "Потребность по месяцам" : "Проверка заказов"}
            </h2>
            <small>{saved}</small>
            <button
              onClick={() => confirm("Очистить черновик импорта?") && update()}
            >
              Очистить
            </button>
          </div>
          {state.notes.map((n, k) => (
            <small key={k}>
              {n}
              <br />
            </small>
          ))}
          {state.rows.length > 0 && (
            <>
              <div className="actions">
                {state.monthly && (
                  <>
                    <select
                      aria-label="Период импорта"
                      value={month}
                      onChange={(e) => {
                        jump(0);
                        select(+e.target.value);
                        update({ ...state, period: +e.target.value });
                      }}
                    >
                      <option value="0">Все месяцы</option>
                      {[...new Set(state.rows.map((x) => x.month))]
                        .sort((a, b) => a - b)
                        .map((n) => (
                          <option key={n} value={n}>
                            {monthName(n)}
                          </option>
                        ))}
                    </select>
                    <label>
                      Год{" "}
                      <input
                        type="number"
                        min="2000"
                        max="2100"
                        value={state.rows[0].year}
                        onChange={(e) =>
                          patch(state.rows, { year: +e.target.value })
                        }
                      />
                    </label>
                    <select
                      value={+even}
                      onChange={(e) => {
                        split(!!+e.target.value);
                        update({ ...state, even: !!+e.target.value });
                      }}
                    >
                      <option value="0">По свободной мощности</option>
                      <option value="1">Поровну по рабочим дням</option>
                    </select>
                  </>
                )}
                <input
                  placeholder="Клиент, товар, накладная"
                  value={search}
                  onChange={(e) => {
                    jump(0);
                    find(e.target.value);
                    update({ ...state, query: e.target.value });
                  }}
                />
                <button onClick={() => patch(visible, { selected: true })}>
                  Выбрать видимые
                </button>
                <button onClick={() => patch(visible, { selected: false })}>
                  Снять выбор
                </button>
                {!state.monthly && (
                  <label>
                    Срок выбранных{" "}
                    <input
                      type="date"
                      onChange={(e) => patch(chosen, { due: e.target.value })}
                    />
                  </label>
                )}
              </div>
              <div className="actions">
                <strong>
                  В расчёт попадут видимые выбранные строки · {chosen.length} ·{" "}
                  {chosen.reduce((n, x) => n + x.qty, 0).toLocaleString("ru")}{" "}
                  шт.
                </strong>
                <label>
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => {
                      keep(e.target.checked);
                      update({ ...state, remember: e.target.checked });
                    }}
                  />{" "}
                  Запомнить соответствия
                </label>
                <button
                  className="primary"
                  disabled={
                    busy ||
                    disabled ||
                    !!missing ||
                    !chosen.length ||
                    catalog.version !== state.version
                  }
                  onClick={() => run(create)}
                >
                  Построить план
                </button>
              </div>
              {state.version !== catalog.version && (
                <button
                  onClick={() => update({ ...state, version: catalog.version })}
                >
                  Применить обновлённый справочник и проверить выбор
                </button>
              )}
              {!!missing && (
                <p role="alert">
                  Уточните товар, покупателя, срок или объём в {missing}{" "}
                  строках. Одинаковые товары одного клиента сопоставятся вместе.
                </p>
              )}
              <small>
                Новый расчёт откроется отдельно. Повтор той же выборки откроет
                существующую книгу. При неизвестных остатках откройте
                «Материалы».
              </small>
              {codes.length > 0 && (
                <details>
                  <summary>
                    Остатки для этого расчёта · {codes.length} поз.
                  </summary>
                  <p>
                    Пустое поле означает, что данных нет. Введите 0, если
                    остаток нулевой. Изменения действуют только в этой книге.
                  </p>
                  {codes.map((code) => (
                    <div className="actions" key={code}>
                      <b>{code}</b>
                      {(["pcs", "film"] as const).map((field) => (
                        <label key={field}>
                          {field === "pcs" ? "Готово, шт." : "Плёнка, кг"}
                          <input
                            type="number"
                            min="0"
                            value={amounts(code)[field]}
                            onChange={(e) =>
                              update({
                                ...state,
                                stocks: {
                                  ...state.stocks,
                                  [code]: {
                                    ...amounts(code),
                                    [field]: e.target.value,
                                  },
                                },
                              })
                            }
                          />
                        </label>
                      ))}
                    </div>
                  ))}
                </details>
              )}
              {missing > 0 && (
                <button
                  onClick={() => {
                    const first = visible.findIndex(
                      (x) => x.selected && invalid(x),
                    );
                    jump(Math.floor(first / 60));
                    requestAnimationFrame(() =>
                      document
                        .querySelector<HTMLElement>(".intake tr[data-check]")
                        ?.scrollIntoView({ block: "center" }),
                    );
                  }}
                >
                  К первой проблемной строке
                </button>
              )}
              {visible.length > 60 && (
                <div className="actions">
                  <button disabled={!page} onClick={() => jump(page - 1)}>
                    Назад
                  </button>
                  {page + 1} из {Math.ceil(visible.length / 60)}
                  <button
                    disabled={(page + 1) * 60 >= visible.length}
                    onClick={() => jump(page + 1)}
                  >
                    Далее
                  </button>
                </div>
              )}
              <div className="reviewGrid">
                <table>
                  <thead>
                    <tr>
                      {[
                        "Вкл.",
                        "Источник",
                        "Покупатель",
                        "Товар из файла",
                        "Позиция производства",
                        "Штук",
                        "Срок",
                        "Приоритет",
                      ].map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {visible.slice(page * 60, page * 60 + 60).map((x) => (
                      <tr
                        key={x.id}
                        data-check={
                          x.selected && invalid(x) ? "yes" : undefined
                        }
                      >
                        <td>
                          <input
                            aria-label={"Включить " + x.row}
                            type="checkbox"
                            checked={x.selected}
                            onChange={(e) =>
                              patch([x], { selected: e.target.checked })
                            }
                          />
                        </td>
                        <td title={x.source}>
                          {x.doc} · {x.row}
                        </td>
                        <td>
                          <input
                            aria-label="Покупатель"
                            value={x.customer}
                            onChange={(e) =>
                              patch([x], { customer: e.target.value })
                            }
                          />
                        </td>
                        <td>
                          {x.code} {x.product}
                        </td>
                        <td>
                          <select
                            aria-label={"Товар " + x.row}
                            value={x.sku}
                            onChange={(e) =>
                              patch(
                                state.rows.filter((y) => y.key === x.key),
                                { sku: e.target.value },
                              )
                            }
                          >
                            <option value="">Выберите товар</option>
                            {[...products]
                              .sort(
                                (a, b) =>
                                  Number(x.suggest.includes(b.sku)) -
                                  Number(x.suggest.includes(a.sku)),
                              )
                              .map((y) => (
                                <option key={y.sku} value={y.sku}>
                                  {x.suggest.includes(y.sku) ? "≈ " : ""}
                                  {y.sku} · {y.name}
                                </option>
                              ))}
                          </select>
                        </td>
                        <td>
                          <input
                            aria-label="Количество"
                            type="number"
                            value={x.qty}
                            onChange={(e) =>
                              patch([x], { qty: +e.target.value })
                            }
                          />
                        </td>
                        <td>
                          {x.month ? (
                            monthName(x.month)
                          ) : (
                            <input
                              aria-label="Срок"
                              type="date"
                              value={x.due}
                              onChange={(e) =>
                                patch([x], { due: e.target.value })
                              }
                            />
                          )}
                        </td>
                        <td>
                          <select
                            aria-label="Приоритет"
                            value={x.priority}
                            onChange={(e) =>
                              patch([x], {
                                priority: e.target.value as Order["priority"],
                              })
                            }
                          >
                            <option value="network">Сеть</option>
                            <option value="wholesale">Опт</option>
                            <option value="stock">Запас</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
const sections = {
  skus: "Товары и нормы",
  machines: "Станки",
  teams: "Бригады",
  stocks: "Остатки",
  supplies: "Комплектующие",
  settings: "Правила",
  headers: "Колонки Excel",
  aliases: "Соответствия",
  closed_days: "Выходные",
};
const labels: Record<string, string> = {
  sku: "SKU",
  name: "Товар",
  area: "Участок",
  primary: "Основной станок",
  alternatives: "Резервные через запятую",
  requires_scan: "Нужен сканер",
  pcs_per_pallet: "Шт. на паллете",
  rate_per_min: "Шт. в минуту",
  film_g: "Плёнка, г",
  crew_size: "Человек",
  crew_rule: "Состав",
  machine_id: "Станок",
  scanner: "Сканер",
  team_id: "Бригада",
  shift: "Смена",
  men: "Мужчин",
  women: "Женщин",
  transfer_rule: "Переброски",
  finished_pcs: "Готово, шт.",
  film_kg: "Плёнка, кг",
  kind: "Тип",
  available_pcs: "Доступно, шт.",
  per_unit: "Расход на штуку",
  ready_at: "Готовность ISO",
  press_sku: "SKU пресса",
  prep_per_hour: "Подготовка в час",
  prep_men: "Мужчин",
  prep_women: "Женщин",
  useful_min: "Полезных минут (390–420)",
  hire_limit: "Лимит найма (20–22)",
  qty: "Количество",
  code: "Артикул",
  product: "Товар",
  customer: "Клиент",
  due: "Отгрузка",
  doc: "Номер",
  key: "Ключ",
  date: "Дата",
};
const blanks = {
  skus: {
    sku: "",
    name: "",
    area: "",
    primary: "",
    alternatives: [],
    requires_scan: null,
    pcs_per_pallet: 1,
    rate_per_min: 1,
    film_g: 0,
    crew_size: 1,
    crew_rule: "",
  },
  machines: { machine_id: "", area: "", scanner: null },
  teams: {
    team_id: "",
    area: "",
    shift: "1",
    men: 0,
    women: 0,
    absent_men: 0,
    absent_women: 0,
    transfer_rule: "",
  },
  stocks: { sku: "", finished_pcs: 0, film_kg: null },
  supplies: {
    sku: "",
    kind: "box",
    available_pcs: null,
    per_unit: 1,
    ready_at: null,
    press_sku: null,
    prep_per_hour: null,
    prep_men: 0,
    prep_women: 0,
  },
  closed_days: { date: "" },
  headers: { qty: "", code: "", product: "", customer: "", due: "", doc: "" },
  aliases: { key: "", sku: "" },
  settings: { useful_min: 400, hire_limit: 20 },
};
type Section = keyof typeof sections;
type Revision = { version: number; time: string; actor: string; note: string };
export function Directory({
  user,
  readOnly,
}: {
  user: User;
  readOnly: boolean;
}) {
  const [c, set] = useState<Catalog>(),
    [tab, pick] = useState<Section>("skus"),
    [search, find] = useState(""),
    [history, list] = useState<Revision[]>([]),
    [note, show] = useState(""),
    [dirty, mark] = useState(false);
  useEffect(() => {
    api<Catalog>("/catalog", user)
      .then(set)
      .catch((e) => show(message(e)));
  }, [user]);
  if (!c) return <p>{note || "Открываем справочники…"}</p>;
  const i = c.inputs;
  const rows: Record<string, unknown>[] =
    tab === "headers"
      ? [{ ...blanks.headers, ...c.headers }]
      : tab === "settings"
        ? [i.settings]
        : tab === "aliases"
          ? Object.entries(c.aliases).map(([key, sku]) => ({ key, sku }))
          : tab === "closed_days"
            ? (i.closed_days ?? []).map((date) => ({ date }))
            : i[tab];
  const fields = Object.keys(blanks[tab]).filter(
    (k) => !k.startsWith("absent"),
  );
  function edit(next: Catalog) {
    set(next);
    mark(true);
    show("Есть несохранённые изменения");
  }
  function apply(items: Record<string, unknown>[]) {
    if (!c) return;
    if (tab === "headers")
      edit({ ...c, headers: items[0] as Catalog["headers"] });
    else if (tab === "aliases")
      edit({
        ...c,
        aliases: Object.fromEntries(
          items.map((x) => [String(x.key), String(x.sku)]),
        ),
      });
    else
      edit({
        ...c,
        inputs: {
          ...i,
          [tab]:
            tab === "settings"
              ? items[0]
              : tab === "closed_days"
                ? items.map((x) => x.date)
                : items,
        },
      });
  }
  function restore(v: Catalog) {
    if (c && confirm("Открыть эту версию для проверки перед сохранением?"))
      edit({ ...v, version: c.version });
  }
  return (
    <div className="intake">
      <p>
        Версия {c.version} · Изменения попадут в новые расчёты. Сохранённые
        планы останутся прежними.
      </p>
      <div className="actions">
        {Object.entries(sections).map(([key, name]) => (
          <button
            aria-pressed={tab === key}
            key={key}
            onClick={() => {
              pick(key as Section);
              find("");
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="actions">
        <input
          placeholder="Поиск в справочнике"
          value={search}
          onChange={(e) => find(e.target.value)}
        />
        {!readOnly &&
          tab !== "headers" &&
          tab !== "settings" &&
          tab !== "aliases" && (
            <button
              onClick={() => {
                find("");
                apply([blanks[tab], ...rows]);
              }}
            >
              Добавить строку
            </button>
          )}
        <button
          disabled={readOnly || !dirty}
          className="primary"
          onClick={() =>
            api<Catalog>("/catalog", user, c)
              .then((v) => {
                set(v);
                mark(false);
                list([]);
                show("Сохранено");
              })
              .catch((e) => show(message(e)))
          }
        >
          Сохранить справочник
        </button>
        <button
          onClick={() =>
            api<Revision[]>("/catalog/history", user)
              .then((h) => {
                list(h);
                if (!h.length) show("Пока нет изменений");
              })
              .catch((e) => show(message(e)))
          }
        >
          История
        </button>
        <a
          download="catalog.json"
          href={
            "data:application/json;charset=utf-8," +
            encodeURIComponent(JSON.stringify(c))
          }
        >
          Скачать JSON
        </a>
        {!readOnly && (
          <label>
            Восстановить из JSON{" "}
            <input
              type="file"
              accept=".json"
              onChange={(e) =>
                e.target.files?.[0]
                  ?.text()
                  .then((v) => {
                    const x = JSON.parse(v);
                    if (
                      !x.inputs?.skus ||
                      !x.aliases ||
                      !x.headers ||
                      !Array.isArray(x.archived)
                    )
                      throw Error("Проверьте формат справочника");
                    restore(x);
                  })
                  .catch((e) => show(message(e)))
              }
            />
          </label>
        )}
      </div>
      <p role="status">{note}</p>
      {history.map((h) => (
        <button
          key={h.version}
          disabled={readOnly}
          onClick={() =>
            api<Catalog>("/catalog/history/" + h.version, user)
              .then(restore)
              .catch((e) => show(message(e)))
          }
        >
          № {h.version} · {h.actor} · {h.note} · {h.time.slice(0, 10)}
        </button>
      ))}
      <div className="reviewGrid">
        <table>
          <thead>
            <tr>
              {fields.map((k) => (
                <th key={k}>{labels[k]}</th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map(
              (r, n) =>
                JSON.stringify(r)
                  .toLowerCase()
                  .includes(search.toLowerCase()) && (
                  <tr key={n}>
                    {fields.map((k) => {
                      const val = r[k],
                        num =
                          typeof val === "number" ||
                          [
                            "film_kg",
                            "available_pcs",
                            "prep_per_hour",
                          ].includes(k);
                      const change = (value: unknown) =>
                        apply(
                          rows.map((x, j) =>
                            n === j ? { ...x, [k]: value } : x,
                          ),
                        );
                      return (
                        <td key={k}>
                          {["scanner", "requires_scan", "kind"].includes(k) ? (
                            <select
                              disabled={readOnly}
                              value={String(val)}
                              aria-label={labels[k]}
                              onChange={(e) =>
                                change(
                                  k === "kind"
                                    ? e.target.value
                                    : JSON.parse(e.target.value),
                                )
                              }
                            >
                              {Object.entries(
                                k === "kind"
                                  ? {
                                      box: "Коробка",
                                      jar: "Банка",
                                      lid: "Крышка",
                                      tablet: "Таблетка",
                                    }
                                  : {
                                      true: "Да",
                                      false: "Нет",
                                      null: "Уточнить",
                                    },
                              ).map(([v, t]) => (
                                <option key={v} value={v}>
                                  {t}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              disabled={readOnly || k === "key"}
                              aria-label={labels[k]}
                              type={
                                num ? "number" : k === "date" ? "date" : "text"
                              }
                              value={String(val ?? "")}
                              onChange={(e) => {
                                const v = e.target.value;
                                change(
                                  num
                                    ? v === ""
                                      ? null
                                      : +v
                                    : k === "alternatives"
                                      ? v.split(",").map((a) => a.trim())
                                      : v ||
                                        (["press_sku", "ready_at"].includes(k)
                                          ? null
                                          : ""),
                                );
                              }}
                            />
                          )}
                        </td>
                      );
                    })}
                    <td>
                      {!readOnly &&
                        (tab === "skus" ? (
                          <button
                            onClick={() => {
                              const id = String(r.sku);
                              edit({
                                ...c,
                                archived: c.archived.includes(id)
                                  ? c.archived.filter((x) => x !== id)
                                  : [...c.archived, id],
                              });
                            }}
                          >
                            {c.archived.includes(String(r.sku))
                              ? "Вернуть"
                              : "В архив"}
                          </button>
                        ) : (
                          tab !== "settings" &&
                          tab !== "headers" && (
                            <button
                              onClick={() => apply(rows.filter((x) => x !== r))}
                            >
                              Убрать
                            </button>
                          )
                        ))}
                    </td>
                  </tr>
                ),
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
