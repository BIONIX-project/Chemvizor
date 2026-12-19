import { AssignmentLock, type JobLocks } from "./JobLocks";
import { priorities } from "./forms";
import {
  ChevronLeft,
  ChevronRight,
  X,
  CircleAlert,
  ArrowUpRight,
} from "lucide-react";
import type { Order, Result, Sku, Stock } from "./api";
type Item = Order & {
  product?: Sku;
  stock?: Stock;
  need?: Result["needs"][number];
  issue?: Result["conflicts"][number];
  jobs: Result["jobs"];
};
const fmt = (n?: number) =>
  n == null ? "–" : n.toLocaleString("ru-RU", { maximumFractionDigits: 3 });
const date = (value: string) =>
  new Date(value.slice(0, 10) + "T12:00Z").toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
export function OrderInspector({
  row,
  rows,
  select,
  close,
  lockTools,
  navigate,
  stale,
  jobId,
  openOrder,
  backToMachine,
  locate,
}: {
  stale: boolean;
  jobId?: string;
  locate: (id: string) => void;
  backToMachine?: () => void;
  openOrder?: () => void;
  row: Item;
  rows: Item[];
  select: (row: Item) => void;
  close: () => void;
  lockTools: JobLocks;
  navigate: (page: string) => void;
}) {
  const index = rows.indexOf(row);
  const n = stale ? undefined : row.need;
  const issue = stale ? undefined : row.issue;
  const film = issue?.code === "MATERIAL_SHORTAGE";
  const kg = row.stock?.film_kg;
  const enough = !n?.unplanned_pcs;
  return (
    <article className="orderInspector" aria-label={"Разбор " + row.order_id}>
      <div className="pager">
        <strong>Заказ {row.order_id}</strong>
        <span>
          {index + 1} из {rows.length}
        </span>
        <button
          disabled={!index}
          aria-label="Предыдущий заказ"
          onClick={() => select(rows[index - 1])}
        >
          <ChevronLeft />
        </button>
        <button
          disabled={index === rows.length - 1}
          aria-label="Следующий заказ"
          onClick={() => select(rows[index + 1])}
        >
          <ChevronRight />
        </button>
        {close && (
          <button aria-label="Закрыть" onClick={close}>
            <X />
          </button>
        )}
      </div>
      <div className="inspectorBody" key={row.order_id}>
        {backToMachine && (
          <button className="link" onClick={backToMachine}>
            <ChevronLeft />К станку
          </button>
        )}
        {!n && (
          <p>{row.cancelled ? "Заказ отменён" : "Нет актуального расчёта"}</p>
        )}
        <h2>{row.product?.name ?? row.sku}</h2>
        <p className="description">
          {row.sku} · {row.customer}
        </p>
        {openOrder && (
          <button className="link" onClick={openOrder}>
            Открыть в заказах <ArrowUpRight />
          </button>
        )}
        <dl>
          <div>
            <dt>Отгрузка</dt>
            <dd>{date(row.ship_date)}</dd>
          </div>
          <div>
            <dt>Заказано</dt>
            <dd>{fmt(row.qty)} шт.</dd>
          </div>
          <div>
            <dt>Со склада</dt>
            <dd>{fmt(n?.allocated_pcs)} шт.</dd>
          </div>
        </dl>
        {n && (
          <div className="inspectorBlock">
            <h3>
              К выпуску <b>{fmt(n.produce_pcs)} шт.</b>
            </h3>
            {n.produce_pcs > 0 && (
              <>
                <div className="meter" aria-hidden="true">
                  <div
                    style={{
                      width: (100 * n.scheduled_pcs) / n.produce_pcs + "%",
                    }}
                  />
                </div>
                <div className="meterKey">
                  <span>
                    В плане <b>{fmt(n.scheduled_pcs)}</b>
                  </span>
                  {!enough && (
                    <span className="risk">
                      Вне плана <b>{fmt(n.unplanned_pcs)}</b>
                    </span>
                  )}
                </div>
              </>
            )}
            {issue && (
              <div className="explain">
                <h4>
                  <CircleAlert />
                  {film ? "Не хватает плёнки" : issue.message}
                </h4>
                <p>
                  {film && kg != null
                    ? "Для выпуска нужно " +
                      fmt(n.film_kg) +
                      " кг, на складе " +
                      fmt(kg) +
                      " кг."
                    : issue.action}
                </p>
                <button
                  className="link"
                  onClick={() => navigate(film ? "materials" : "schedule")}
                >
                  {film ? "Проверить остатки" : "Открыть план"} <ArrowUpRight />
                </button>
              </div>
            )}
          </div>
        )}
        {n && row.jobs.length > 0 && (
          <div className="inspectorBlock">
            <h3>Загрузка станков</h3>
            {row.jobs.map((j) => (
              <div className="assignmentRow" key={j.job_id}>
                <button
                  type="button"
                  title="Показать задание на графике"
                  onClick={() => locate(j.job_id)}
                  className="assignment"
                  aria-current={jobId === j.job_id ? "true" : undefined}
                >
                  <span>
                    <strong>{j.machine_id}</strong>
                    <span>
                      {fmt(j.qty)}{" "}
                      {j.operation === "press"
                        ? "табл."
                        : j.operation === "prep"
                          ? "кор."
                          : "шт."}
                    </span>
                  </span>
                  <small>
                    {date(j.start)} · {j.start.slice(11, 19)}–
                    {j.end.slice(11, 19)}
                  </small>
                  <small>
                    {j.shift} смена ·{" "}
                    {j.operation === "press"
                      ? "Прессование"
                      : j.operation === "prep"
                        ? "Подготовка"
                        : "Выпуск"}
                    {j.locked ? " · Закреплено" : ""}
                  </small>
                </button>
                <AssignmentLock job={j} locks={lockTools} />
              </div>
            ))}
          </div>
        )}
        {openOrder && (
          <div className="inspectorBlock">
            <h3>Условия заказа</h3>
            <dl>
              <div>
                <dt>Приоритет</dt>
                <dd>{priorities[row.priority]}</dd>
              </div>
              <div>
                <dt>Машина подтверждена</dt>
                <dd>
                  {row.truck_confirmed == null
                    ? "Нет данных"
                    : row.truck_confirmed
                      ? "Да"
                      : "Нет"}
                </dd>
              </div>
              <div>
                <dt>Готовая продукция</dt>
                <dd>{fmt(row.stock?.finished_pcs)} шт.</dd>
              </div>
            </dl>
            {row.comment && <p>{row.comment}</p>}
          </div>
        )}
        {n && (
          <details>
            <summary>Данные для расчёта</summary>
            <dl>
              <div>
                <dt>Плёнка на единицу</dt>
                <dd>{fmt(row.product?.film_g)} г</dd>
              </div>
              <div>
                <dt>Расход плёнки</dt>
                <dd>{fmt(n.film_kg)} кг</dd>
              </div>
              <div>
                <dt>Время на выпуск</dt>
                <dd>{fmt(n.runtime_min)} мин</dd>
              </div>
              <div>
                <dt>Паллеты</dt>
                <dd>{fmt(n.pallets)}</dd>
              </div>
            </dl>
          </details>
        )}
      </div>
    </article>
  );
}
