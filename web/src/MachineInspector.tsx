import { AssignmentLock, type JobLocks } from "./JobLocks";
import { ChevronRight, X } from "lucide-react";
import type { Inputs, Result, Interval } from "./api";
import { machineLoad } from "./machineLoad";

function duration(ms: number) {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor(ms / 1000) % 60;
  return [
    minutes >= 60 ? Math.floor(minutes / 60) + " ч" : "",
    minutes % 60 || !ms ? (minutes % 60) + " мин" : "",
    seconds ? seconds + " с" : "",
  ]
    .filter(Boolean)
    .join(" ");
}
const time = (ms: number) =>
  new Date(ms + 10800000).toISOString().slice(11, ms % 60000 ? 19 : 16);
type Props = {
  machine: Inputs["machines"][number];
  inputs: Inputs;
  day: string;
  result?: Result;
  close: () => void;
  lockTools: JobLocks;
  select: (id: string) => void;
};
export function MachineInspector({
  machine,
  inputs,
  day,
  result,
  close,
  lockTools,
  select,
}: Props) {
  const { machine_id: id, area, scanner } = machine;
  const { jobs, shifts, work, ratio, stops, locks, start, end } = machineLoad(
    day,
    id,
    inputs,
    result,
  );
  const range = (item: Interval) =>
    time(Math.max(start, Date.parse(item.start))) +
    "–" +
    time(Math.min(end, Date.parse(item.end)));
  const issues =
    result?.conflicts.filter(
      (c) =>
        c.machine_id === id &&
        (!c.order_id || jobs.some((j) => j.order_id === c.order_id)),
    ) ?? [];
  const count = new Set(jobs.map((j) => j.order_id)).size;
  const products = inputs.skus.filter(
    (s) => s.primary === id || s.alternatives.includes(id),
  );
  return (
    <article
      className="orderInspector machineInspector"
      aria-label={"Станок " + id}
    >
      <div className="pager">
        <strong>Станок {id}</strong>
        <button aria-label="Закрыть" onClick={close}>
          <X />
        </button>
      </div>
      <div className="inspectorBody">
        <h2>{area}</h2>
        <p className="description">
          {new Date(start).toLocaleDateString("ru-RU", {
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "Europe/Volgograd",
          })}{" "}
          · 08:00–00:00
        </p>
        {result ? (
          <>
            <div className="inspectorBlock">
              <h3>
                Загрузка за день{" "}
                <b>
                  {ratio.toLocaleString("ru-RU", {
                    style: "percent",
                    maximumFractionDigits: 1,
                  })}
                </b>
              </h3>
              <div className="meter" aria-hidden="true">
                {shifts.map((s, k) => (
                  <span key={k}>
                    {s.work > 0 && (
                      <i
                        style={{
                          width: ((100 * s.work) / (end - start)) * 2 + "%",
                        }}
                      />
                    )}
                  </span>
                ))}
              </div>
              <div className="meterKey">
                <span>
                  В работе <b>{duration(work)}</b> из 16 ч
                </span>
                <span>
                  Заказов <b>{count}</b>
                </span>
              </div>
              <dl>
                {shifts.map((s, k) => (
                  <div key={k}>
                    <dt>
                      {k + 1}-я смена · {k ? "16:00–00:00" : "08:00–16:00"}
                    </dt>
                    <dd>{duration(s.work)}</dd>
                  </div>
                ))}
                <div>
                  <dt>Простой</dt>
                  <dd>{duration(shifts[0].downtime + shifts[1].downtime)}</dd>
                </div>
                <div>
                  <dt>Без заданий и простоев</dt>
                  <dd>{duration(shifts[0].free + shifts[1].free)}</dd>
                </div>
              </dl>
              {shifts.some((s) => s.overlap > 0) && (
                <p className="risk">Назначения пересекаются с простоем.</p>
              )}
              {issues.map((c, k) => (
                <p key={k} className="risk">
                  {c.order_id && <b>{c.order_id} · </b>}
                  {c.message}. {c.action}
                </p>
              ))}
            </div>
            <div className="inspectorBlock">
              <h3>Назначенные заказы</h3>
              {!jobs.length && (
                <p className="description">На выбранную дату заданий нет.</p>
              )}
              {jobs.map((j) => {
                const o = inputs.orders.find((x) => x.order_id === j.order_id);
                const sku = inputs.skus.find((x) => x.sku === o?.sku);
                return (
                  <div className="assignmentRow" key={j.job_id}>
                    <button
                      className="machineJob"

                      onClick={() => select(j.job_id)}
                    >
                      <span>
                        <b>{j.order_id}</b>
                        <b>{j.qty.toLocaleString("ru-RU")} шт.</b>
                      </span>
                      {o && <span>{sku?.name ?? o.sku}</span>}
                      <small>
                        {range(j)} · {j.shift} смена ·{" "}
                        {j.operation === "press"
                          ? "Прессование"
                          : j.operation === "prep"
                            ? "Подготовка"
                            : "Выпуск"}
                        {j.locked ? " · Закреплено" : ""}
                      </small>
                      <ChevronRight />
                    </button>
                    <AssignmentLock job={j} locks={lockTools} />
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <p>Нет актуального расчёта загрузки. Пересчитайте план.</p>
        )}
        {stops.length > 0 && (
          <div className="inspectorBlock">
            <h3>Простои</h3>
            {stops.map((s, k) => (
              <p key={k}>
                {range(s)} · {s.reason}
              </p>
            ))}
          </div>
        )}
        {locks.length > 0 && (
          <div className="inspectorBlock">
            <h3>Закрепления</h3>
            {locks.map((l, k) => (
              <p key={k}>
                {l.order_id} · {range(l)} · {l.qty.toLocaleString("ru-RU")} шт.
              </p>
            ))}
          </div>
        )}
        <div className="inspectorBlock">
          <h3>Параметры станка</h3>
          <dl>
            <div>
              <dt>Сканер</dt>
              <dd>
                {scanner == null ? "Нет данных" : scanner ? "Есть" : "Нет"}
              </dd>
            </div>
            <div>
              <dt>Полезное время на смену</dt>
              <dd>{duration(inputs.settings.useful_min * 60000)}</dd>
            </div>
          </dl>
          {!!products.length && (
            <details>
              <summary>Продукция ({products.length})</summary>
              {products.map((s) => (
                <p key={s.sku}>
                  {s.name}
                  <small>
                    {s.sku} · {s.primary === id ? "Основной" : "Резервный"} ·{" "}
                    {s.rate_per_min} шт./мин
                  </small>
                </p>
              ))}
            </details>
          )}
        </div>
      </div>
    </article>
  );
}
