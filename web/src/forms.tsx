import {FieldGuide,type ToolMode} from "./PlanTools";
import { useState } from "react";
import { Dialog } from "@mui/material";
import { X } from "lucide-react";
import type { MonthlyLine, Change, Inputs, Order, Supply } from "./api";
export const priorities = {
  network: "Торговая сеть",
  wholesale: "Опт",
  stock: "В запас",
};
export const kinds = {
  jar: "Банки",
  lid: "Крышки",
  box: "Коробки",
  tablet: "Таблетки",
};
export type Mode =
  | "Заказ"
  | "Остатки"
  | "Невыход"
  | "Простой"
  | "Закрепление"
  | "Параметры"
  | "Материалы"
  | "Сохранить версию";
export type Config = { start: string; days: number; asOf: string };
export const local = (v: string) =>
  v.length === 16 ? v + ":00+03:00" : v + "+03:00";
export function Editor({
  tool, pending, serverError,
  mode,
  i,
  order,
  sourceLine,
  config,
  date,
  close,
  submit,
  partial,
}: {
  tool?:ToolMode; pending?:boolean; serverError?:string;
  mode: Mode;
  i: Inputs;
  order?: Order;
  sourceLine?: MonthlyLine;
  config: Config;
  date: string;
  close: () => void;
  submit: (
    changes: Change[],
    c?: Config,
    note?: string,
    recalc?: boolean | "compare",
  ) => void;
  partial: boolean;
}) {
  const trial=tool==='Что будет, если…';
  const [sku, setSku] = useState(
    order?.sku ?? (sourceLine && mode === "Заказ" ? "" : i.skus[0].sku),
  );
  const [team, setTeam] = useState(i.teams[0].team_id);
  const [day, setDay] = useState(date);
  const [kind, setKind] = useState<Supply["kind"]>("box");
  const [error, setError] = useState("");
  const t = i.teams.find((a) => a.team_id === team)!;
  const a = i.absences.find((a) => a.team_id === team && a.date === day) ?? t;
  const stock = i.stocks.find((s) => s.sku === sku);
  const supply = i.supplies.find((s) => s.sku === sku && s.kind === kind);
  const product = (
    <label>
      Позиция
      <select
        required
        aria-label="Позиция"
        value={sku}
        onChange={(e) => setSku(e.target.value)}
      >
        {!sku && <option value="">Выберите позицию справочника</option>}
        {i.skus.map((s) => (
          <option key={s.sku} value={s.sku}>
            {s.sku} · {s.name}
          </option>
        ))}
      </select>
    </label>
  );
  const stocks = (
    <div className="pair" key={sku}>
      <label>
        Общий остаток SKU, шт.
        <input
          name="finished"
          type="number"
          min="0"
          required
          defaultValue={stock?.finished_pcs}
        />
      </label>
      <label>
        Плёнка, кг
        <input
          name="film"
          inputMode="decimal"
          placeholder="Нет данных"
          defaultValue={stock?.film_kg ?? ""}
        />
      </label>
    </div>
  );
  return (
    <Dialog
      open
      onClose={close}
      fullWidth
      maxWidth="sm"
      aria-labelledby="heading"
    >
      <form
        className="editor"
        onSubmit={(e) => {
          e.preventDefault();
          const clicked = (
            e.nativeEvent as SubmitEvent
          ).submitter?.getAttribute("value");
          const recalc =
            trial || clicked === "compare" ? "compare" : clicked === "recalc";
          const f = new FormData(e.currentTarget);
          const v = (k: string) => String(f.get(k) ?? "").trim();
          const num = (k: string) => Number(v(k).replace(",", "."));
          const time = {
            start: local(v("start")),
            end: local(v("end")),
            machine_id: v("machine"),
          };
          if (
            ["Простой", "Закрепление"].includes(mode) &&
            time.end <= time.start
          )
            return setError("Конец должен быть позже начала");
          const changes: Change[] = [];
          if (
            f.has("cancel") &&
            !order?.cancelled &&
            !confirm("Отменить заказ и освободить его резерв при пересчёте?")
          )
            return;
          if (mode === "Простой" && !v("reason"))
            return setError("Укажите причину простоя");
          if (mode === "Заказ") {
            if (!v("id") || !v("customer"))
              return setError("Заполните ID и клиента");

            if (!order && i.orders.some((o) => o.order_id === v("id")))
              return setError("ID уже существует. Откройте заказ в таблице.");
            changes.push({
              op: "put_order",
              value: {
                period_start: order?.period_start,
                demand_id: order?.demand_id,
                order_id: v("id"),
                customer: v("customer"),
                sku,
                qty: num("qty"),
                rate_cap: v("speedLimit") ? num("speedLimit") : null,
                ship_date: v("date"),
                cancelled: f.has("cancel"),
                priority: v("priority") as Order["priority"],
                truck_confirmed:
                  v("truck") === "" ? null : v("truck") === "yes",
                comment: v("comment"),
              },
            });
          }
          if (mode === "Остатки" || mode === "Заказ") {
            if (!Number.isFinite(num("film")) || num("film") < 0)
              return setError("Укажите неотрицательный остаток плёнки");
            if (
              !stock ||
              stock.finished_pcs !== num("finished") ||
              stock.film_kg !== (v("film") ? num("film") : null)
            )
              changes.push({
                op: "put_stock",
                value: {
                  sku,
                  finished_pcs: num("finished"),
                  film_kg: v("film") ? num("film") : null,
                },
              });
          }
          if (
            mode === "Материалы" &&
            num("speed") &&
            !(num("prepMen") + num("prepWomen"))
          )
            return setError("Укажите, сколько сотрудников готовят коробки.");
          if (mode === "Материалы")
            changes.push({
              op: "put_supply",
              value: {
                sku,
                kind,
                available_pcs: v("available") ? num("available") : null,
                per_unit: num("per"),
                press_sku: v("press") || null,
                prep_per_hour: num("speed") || null,
                prep_men: num("prepMen"),
                prep_women: num("prepWomen"),
                ready_at: v("ready") ? local(v("ready")) : null,
              },
            });
          if (mode === "Невыход")
            changes.push({
              op: "put_absence",
              value: {
                team_id: team,
                date: day,
                absent_men: num("m"),
                absent_women: num("w"),
                hire_men_cap: v("hireMen") ? num("hireMen") : null,
                hire_women_cap: v("hireWomen") ? num("hireWomen") : null,
              },
            });
          if (mode === "Простой")
            changes.push({
              op: "set_outages",
              value: [
                ...i.outages,
                ...Array.from(
                  new Set([time.machine_id, ...f.getAll("also").map(String)]),
                ).map((machine_id) => ({
                  ...time,
                  machine_id,
                  reason: v("reason"),
                })),
              ],
            });
          if (mode === "Закрепление")
            changes.push({
              op: "set_locks",
              value: [
                ...i.locks,
                { ...time, order_id: v("id"), qty: num("qty") },
              ],
            });
          if (mode === "Параметры")
            return submit(
              [
                {
                  op: "set_settings",
                  value: { useful_min: num("min"), hire_limit: num("limit") },
                },
              ],
              { start: v("date"), days: num("days"), asOf: v("asof") },
              undefined,
              recalc,
            );
          submit(
            changes,
            undefined,
            mode === "Сохранить версию" ? v("note") : undefined,
            recalc,
          );
        }}
      >
        <div className="line">
          <h2 id="heading">
            {mode === "Заказ"
              ? order
                ? "Изменить заказ"
                : "Новый заказ"
              : mode}
          </h2>
          <button type="button" aria-label="Закрыть" onClick={close}>
            <X size={18} />
          </button>
        </div>
        {tool && <FieldGuide mode={mode} existing={!!order} trial={trial}/>}
        {tool && serverError && <p role="alert">{serverError}</p>}
        {mode === "Заказ" && sourceLine && (
          <p>
            Месяц {sourceLine.month} · {sourceLine.product} · {sourceLine.qty}{" "}
            шт. Проверьте объём партии и дату отгрузки. Период расчёта
            начинается {config.start}.
          </p>
        )}
        {mode === "Заказ" && (
          <>
            <div className="pair">
              <label>
                ID заказа
                <input
                  required
                  maxLength={80}
                  placeholder="Например, ORD-116"
                  name="id"
                  readOnly={!!order}
                  defaultValue={order?.order_id}
                />
              </label>
              <label>
                Клиент
                <input
                  required
                  name="customer"
                  defaultValue={order?.customer ?? sourceLine?.customer}
                />
              </label>
            </div>
            {product}
            <div className="pair">
              <label>
                Количество, шт.
                <input
                  required
                  type="number"
                  min="1"
                  name="qty"
                  defaultValue={order?.qty ?? sourceLine?.qty}
                />
              </label>
              <label>
                Отгрузка
                <input
                  type="date"
                  name="date"
                  required
                  defaultValue={order?.ship_date ?? (sourceLine ? "" : date)}
                />
              </label>
            </div>
            <details>
              <summary>Снижение скорости для этой партии</summary>
              <label>
                Фактический предел, шт./мин
                <input
                  type="number"
                  step="any"
                  name="speedLimit"
                  min="0.001"
                  max={i.skus.find((x) => x.sku === sku)?.rate_per_min}
                  defaultValue={order?.rate_cap ?? ""}
                  placeholder="Пусто – по справочнику"
                />
              </label>
            </details>
            <div className="pair">
              <label>
                Приоритет
                <select
                  name="priority"
                  defaultValue={order?.priority ?? "wholesale"}
                >
                  {Object.entries(priorities).map(([v, n]) => (
                    <option key={v} value={v}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Машина подтверждена
                <select
                  name="truck"
                  defaultValue={
                    order?.truck_confirmed == null
                      ? ""
                      : order.truck_confirmed
                        ? "yes"
                        : "no"
                  }
                >
                  <option value="">Неизвестно</option>
                  <option value="yes">Да</option>
                  <option value="no">Нет</option>
                </select>
              </label>
            </div>
            {stocks}
            <small>Общий запас используется всеми заказами этой позиции.</small>
            <label>
              Комментарий
              <textarea
                name="comment"
                maxLength={1000}
                defaultValue={order?.comment}
              />
            </label>
            {order && (
              <label>
                <input
                  type="checkbox"
                  name="cancel"
                  defaultChecked={order.cancelled}
                />{" "}
                Отменить заказ при пересчёте
              </label>
            )}
          </>
        )}
        {mode === "Остатки" && (
          <>
            {product}
            {stocks}
          </>
        )}
        {mode === "Материалы" && (
          <>
            {product}
            <label>
              Материал
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as Supply["kind"])}
              >
                {Object.entries(kinds).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <div key={sku + kind}>
              <label>
                Доступно, шт.
                <input
                  name="available"
                  type="number"
                  min="0"
                  defaultValue={supply?.available_pcs ?? ""}
                />
              </label>
              <label>
                Расход на единицу
                <input
                  required
                  name="per"
                  type="number"
                  min="1"
                  placeholder={
                    kind === "tablet" ? "Таблеток в пачке" : undefined
                  }
                  defaultValue={
                    supply?.per_unit ?? (kind === "tablet" ? undefined : 1)
                  }
                />
              </label>
              <label>
                Готовность
                <input
                  type="datetime-local"
                  name="ready"
                  defaultValue={supply?.ready_at?.slice(0, 16)}
                />
              </label>
              {i.skus.find((x) => x.sku === sku)?.area === "ЦФГП" &&
                kind === "tablet" && (
                  <>
                    <label>
                      Если таблеток не хватает
                      <select
                        name="press"
                        defaultValue={supply?.press_sku ?? ""}
                      >
                        <option value="">
                          Использовать только готовый запас
                        </option>
                        {i.skus
                          .filter((x) => x.area === "Пресс таблеток")
                          .map((x) => (
                            <option key={x.sku} value={x.sku}>
                              {x.sku} · {x.name} · {x.rate_per_min} шт./мин
                            </option>
                          ))}
                      </select>
                    </label>
                    <small>
                      Выберите полуфабрикат только при совместимой рецептуре.
                      Введите 0, если запаса нет.
                    </small>
                  </>
                )}
              {i.skus.find((x) => x.sku === sku)?.area === "ЦФГП" &&
                kind === "box" && (
                  <>
                    <label>
                      Подготовка коробок накануне, шт./ч
                      <input
                        type="number"
                        min="1"
                        name="speed"
                        defaultValue={supply?.prep_per_hour ?? ""}
                        placeholder="Пусто – только готовые коробки"
                      />
                    </label>
                    <div className="pair">
                      <label>
                        Мужчин
                        <input
                          type="number"
                          min="0"
                          name="prepMen"
                          defaultValue={supply?.prep_men ?? 0}
                        />
                      </label>
                      <label>
                        Женщин
                        <input
                          type="number"
                          min="0"
                          name="prepWomen"
                          defaultValue={supply?.prep_women ?? 0}
                        />
                      </label>
                    </div>
                    <small>
                      Задание нужно выдать до 09:00 за день до фасовки. Укажите
                      норму только для подтверждённой бригады.
                    </small>
                  </>
                )}
            </div>
          </>
        )}
        {mode === "Невыход" && (
          <>
            <label>
              Бригада
              <select value={team} onChange={(e) => setTeam(e.target.value)}>
                {i.teams.map((t) => (
                  <option key={t.team_id} value={t.team_id}>
                    {t.area} · {t.shift}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Дата
              <input
                type="date"
                required
                min={config.start}
                max={new Date(
                  Date.parse(config.start) + (config.days - 1) * 86400000,
                )
                  .toISOString()
                  .slice(0, 10)}
                value={day}
                onChange={(e) => setDay(e.target.value)}
              />
            </label>
            <p>
              Штат {t.men} м / {t.women} ж. Укажите итоговое число
              отсутствующих. Если людей не хватит, после пересчёта появится
              заявка на наём или предложение перевода.
            </p>
            <div className="pair" key={team + day}>
              <label>
                Мужчин
                <input
                  type="number"
                  name="m"
                  required
                  min={0}
                  max={t.men}
                  defaultValue={a.absent_men}
                />
              </label>
              <label>
                Женщин
                <input
                  type="number"
                  name="w"
                  required
                  min={0}
                  max={t.women}
                  defaultValue={a.absent_women}
                />
              </label>
            </div>
            <details key={"hire" + team + day}>
              <summary>Подрядчик не может прислать всех</summary>
              <small>
                Максимум доступных наёмников для этого участка и смены. 0 –
                никто не выйдет, пусто – общий лимит.
              </small>
              <div className="pair">
                <label>
                  Доступно мужчин
                  <input
                    name="hireMen"
                    type="number"
                    min="0"
                    defaultValue={
                      "hire_men_cap" in a ? (a.hire_men_cap ?? "") : ""
                    }
                  />
                </label>
                <label>
                  Доступно женщин
                  <input
                    name="hireWomen"
                    type="number"
                    min="0"
                    defaultValue={
                      "hire_women_cap" in a ? (a.hire_women_cap ?? "") : ""
                    }
                  />
                </label>
              </div>
            </details>
          </>
        )}
        {(mode === "Простой" || mode === "Закрепление") && (
          <>
            <label>
              Станок
              <select name="machine">
                {i.machines.map((m) => (
                  <option key={m.machine_id}>{m.machine_id}</option>
                ))}
              </select>
            </label>
            <div className="pair">
              <label>
                Начало
                <input
                  required
                  type="datetime-local"
                  name="start"
                  defaultValue={date + "T08:00"}
                />
              </label>
              <label>
                Конец
                <input
                  required
                  type="datetime-local"
                  name="end"
                  defaultValue={date + "T16:00"}
                />
              </label>
            </div>
            {mode === "Простой" ? (
              <>
                <label>
                  Причина
                  <input name="reason" required />
                </label>
                <details>
                  <summary>Остановить ещё станки на это время</summary>
                  <small>
                    Например, при поломке общего компрессора. Отметьте только
                    зависимые линии.
                  </small>
                  {i.machines.map((m) => (
                    <label key={m.machine_id}>
                      <input type="checkbox" name="also" value={m.machine_id} />
                      {m.machine_id} · {m.area}
                    </label>
                  ))}
                </details>
              </>
            ) : (
              <>
                <label>
                  Заказ
                  <select required name="id">
                    {i.orders
                      .filter((o) => !o.cancelled)
                      .map((o) => (
                        <option key={o.order_id}>{o.order_id}</option>
                      ))}
                  </select>
                </label>
                <label>
                  Количество
                  <input required min={1} name="qty" type="number" />
                </label>
              </>
            )}
          </>
        )}
        {mode === "Параметры" && (
          <>
            <div className="pair">
              <label>
                Начало периода
                <input
                  name="date"
                  type="date"
                  required
                  defaultValue={config.start}
                />
              </label>
              <label>
                Дней
                <input
                  name="days"
                  type="number"
                  min="1"
                  max="366"
                  required
                  defaultValue={config.days}
                />
              </label>
            </div>
            <label>
              Момент расчёта · Волгоград
              <input
                type="datetime-local"
                required
                name="asof"
                defaultValue={config.asOf}
              />
            </label>
            <div className="pair">
              <label>
                Полезных минут
                <input
                  name="min"
                  type="number"
                  min={390}
                  max={420}
                  required
                  defaultValue={i.settings.useful_min}
                />
              </label>
              <label>
                Лимит найма
                <input
                  name="limit"
                  type="number"
                  min={20}
                  max={22}
                  required
                  defaultValue={i.settings.hire_limit}
                />
              </label>
            </div>
          </>
        )}
        {mode === "Сохранить версию" && (
          <>
            <label>
              Заметка
              <textarea name="note" maxLength={1000} />
            </label>
            {partial && (
              <label>
                <input type="checkbox" required /> Сохранить вариант с
                нерешёнными конфликтами
              </label>
            )}
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <div className="actions">
          <button type="button" onClick={close}>
            Отмена
          </button>
          {trial ? <button className="primary" value="compare" disabled={pending}>{pending?"Сравниваем…":"Сравнить с планом"}</button> : mode === "Сохранить версию" ? (
            <button className="primary">Сохранить</button>
          ) : (
            <>
              <button title="Оставить изменения в черновике без расчёта">
                Применить
              </button>
              {import.meta.env.MODE !== "fixture" && (
                <button value="compare">Что изменится?</button>
              )}
              <button className="primary" value="recalc">
                Применить и пересчитать
              </button>
            </>
          )}
        </div>
      </form>
    </Dialog>
  );
}
