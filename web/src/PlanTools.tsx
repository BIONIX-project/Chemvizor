import { Dialog } from "@mui/material";
import { useState, useRef, useLayoutEffect } from "react";
import type { Inputs, Order, Result } from "./api";
import type { Mode } from "./forms";
import "./planTools.css";

type Conflict = Result["conflicts"][number];
export type ToolMode = "Помощник" | "Что будет, если…";
type Panel = ToolMode | "Центр проблем";
const center = "Центр проблем";
const experiment = "Что будет, если…";

export function PlanTools({
  inputs,
  result,
  write,
  live,
  launch,
  jump,
  navigate,
}: {
  inputs: Inputs;
  result?: Result;
  write: boolean;
  live: boolean;
  launch: (tool: ToolMode, mode: Mode, order?: Order) => void;
  jump: (id: string) => void;
  navigate: (page: string, issue: Conflict) => void;
}) {
  const [panel, setPanel] = useState<Panel>();
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const [selected, select] = useState("");
  const all = result?.conflicts ?? [];
  const issues = all
    .filter(
      (c) =>
        (!filter || filter === c.severity) &&
        [c.order_id, c.message, c.action, c.area, c.machine_id]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .sort(
      (a, b) =>
        Number(b.severity === "blocking") - Number(a.severity === "blocking"),
    );
  const order = inputs.orders.find(
    (o) => o.order_id === selected && !o.cancelled,
  );
  function open(tool: Panel) {
    setPanel(tool);
    setFilter("");
    setQuery("");
    select("");
  }
  function start(mode: Mode, target?: Order) {
    if (!panel || panel === center) return;
    launch(panel, mode, target);
    setPanel(undefined);
  }
  return (
    <>
      <div className="planTools" aria-label="Инструменты плана">
        <button disabled={!result} onClick={() => open(center)}>
          Центр проблем {result && "· " + all.length}
        </button>
        {write && <button onClick={() => open("Помощник")}>Помощник</button>}
        {write && (
          <button disabled={!result} onClick={() => open(experiment)}>
            {experiment}
          </button>
        )}
        {!result && <small>Для анализа пересчитайте план.</small>}
      </div>
      {panel && (
        <Dialog
          open
          onClose={() => setPanel(undefined)}
          fullWidth
          maxWidth="sm"
          aria-labelledby="tools-title"
        >
          <div className="intake planPanel">
            <h2 id="tools-title">{panel}</h2>
            {panel === experiment && !live && (
              <small>Деморежим · один учебный вариант</small>
            )}
            {panel === center ? (
              <>
                <div className="actions">
                  <input
                    aria-label="Поиск проблем"
                    placeholder="Заказ, станок, причина"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  <select
                    aria-label="Приоритет"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    <option value="">Все ({all.length})</option>
                    <option value="blocking">
                      Блокируют (
                      {all.filter((c) => c.severity === "blocking").length})
                    </option>
                    <option value="warning">
                      Предупреждения (
                      {all.filter((c) => c.severity === "warning").length})
                    </option>
                  </select>
                </div>
                {!issues.length && (
                  <p>
                    {all.length
                      ? "Совпадений нет. Измените поиск или приоритет."
                      : "В текущем расчёте нет замечаний."}
                  </p>
                )}
                {issues.map((c, index) => {
                  const staff = c.unit === "people";
                  const materials =
                    c.unit === "kg" ||
                    [
                      "MATERIAL_SHORTAGE",
                      "PREP_LATE",
                      "PRESS_SHORTAGE",
                    ].includes(c.code);
                  const page = staff
                    ? "staff"
                    : materials
                      ? "materials"
                      : "schedule";
                  return (
                    <article key={index}>
                      <strong
                        className={
                          c.severity === "blocking"
                            ? "conflictBlocking"
                            : "conflictWarning"
                        }
                      >
                        {c.severity === "blocking"
                          ? "Блокирует"
                          : "Предупреждение"}
                      </strong>
                      {" · " +
                        [c.order_id, c.area, c.machine_id]
                          .filter(Boolean)
                          .join(" · ")}
                      <p>
                        {c.message}{" "}
                        {c.missing != null &&
                          c.unit &&
                          "Нехватка – " +
                            c.missing +
                            " " +
                            {
                              pcs: "шт.",
                              people: "чел.",
                              min: "мин",
                              kg: "кг",
                            }[c.unit]}
                      </p>
                      <p>{c.action}</p>
                      <div className="actions">
                        {c.order_id && (
                          <button
                            onClick={() => {
                              setPanel(undefined);
                              jump(c.order_id!);
                            }}
                          >
                            Открыть заказ {c.order_id}
                          </button>
                        )}
                        {(page !== "schedule" || !c.order_id) && (
                          <button
                            onClick={() => {
                              setPanel(undefined);
                              navigate(page, c);
                            }}
                          >
                            {staff
                              ? "Персонал"
                              : materials
                                ? "Материалы"
                                : "К плану"}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </>
            ) : (
              <>
                <p>
                  {panel === experiment
                    ? "Измените условие и сравните результат с текущим расчётом. Черновик изменится только после выбора варианта."
                    : "Выберите задачу. Помощник откроет рабочую форму и выделит поля по порядку. Вы сами решите, применять ли изменения."}
                </p>
                <div className="actions">
                  {panel === "Помощник" && (
                    <button onClick={() => start("Заказ")}>
                      Создать заказ
                    </button>
                  )}
                  <button
                    disabled={!inputs.machines.length}
                    onClick={() => start("Простой")}
                  >
                    Простой станка
                  </button>
                  <button
                    disabled={!inputs.teams.length}
                    onClick={() => start("Невыход")}
                  >
                    Невыход сотрудников
                  </button>
                </div>
                <label>
                  Заказ
                  <select
                    value={selected}
                    onChange={(e) => select(e.target.value)}
                  >
                    <option value="">Выберите заказ</option>
                    {inputs.orders
                      .filter((o) => !o.cancelled)
                      .map((o) => (
                        <option key={o.order_id} value={o.order_id}>
                          {o.order_id} · {o.qty} шт.
                        </option>
                      ))}
                  </select>
                </label>
                <button disabled={!order} onClick={() => start("Заказ", order)}>
                  Изменить объём заказа
                </button>
              </>
            )}
            <button onClick={() => setPanel(undefined)}>Закрыть</button>
          </div>
        </Dialog>
      )}
    </>
  );
}

const instructions = {
  create: [
    ["[name=id]", "Укажите уникальный номер нового заказа."],
    ["[name=customer]", "Введите название клиента."],
    ["[aria-label=Позиция]", "Выберите товар и проверьте остатки."],
  ],
  quantity: [
    ["[name=qty]", "Введите полный объём заказа в штуках."],
    ["[name=date]", "Проверьте дату отгрузки."],
  ],
  machine: [
    ["[name=machine]", "Выберите станок, который будет недоступен."],
    ["[name=start]", "Укажите начало простоя."],
    ["[name=end]", "Укажите окончание после начала простоя."],
    ["[name=reason]", "Укажите причину остановки."],
  ],
  staffing: [
    ["select", "Выберите участок и смену."],
    ["[type=date]", "Выберите день в периоде расчёта."],
    ["[name=m]", "Укажите всего отсутствующих мужчин в бригаде."],
    ["[name=w]", "Укажите всего отсутствующих женщин. Проверьте лимиты найма."],
  ],
};

/** Подсказки перемещают фокус в существующей форме, не вводят данные и не отправляют её. */
export function FieldGuide({
  mode,
  existing,
  trial,
}: {
  mode: Mode;
  existing: boolean;
  trial: boolean;
}) {
  const [step, setStep] = useState(0);
  const steps =
    mode === "Заказ"
      ? [...(existing ? [] : instructions.create), ...instructions.quantity]
      : mode === "Простой"
        ? instructions.machine
        : instructions.staffing;
  const sequence = [
    ...steps,
    trial
      ? [
          "[value=compare]",
          "Сравните результаты. Отмена оставит текущий план без изменений.",
        ]
      : [
          "[value=recalc]",
          "Проверьте данные и пересчитайте черновик. Сохранение версии – отдельное действие.",
        ],
  ];
  const anchor = useRef<HTMLDivElement>(null);
  const selector = sequence[step][0];
  useLayoutEffect(() => {
    const target = anchor.current
      ?.closest("form")
      ?.querySelector<HTMLElement>(selector);
    target?.setAttribute("data-hint", "");
    return () => target?.removeAttribute("data-hint");
  }, [selector]);
  return (
    <div ref={anchor} className="fieldGuide">
      <strong>
        {trial ? experiment : "Помощник"} · {step + 1} из {sequence.length}
      </strong>
      <p aria-live="polite">{sequence[step][1]}</p>
      {sequence.map(([selector], index) => (
        <button
          type="button"
          key={selector}
          aria-label={"Подсказка " + (index + 1)}
          aria-pressed={step === index}
          onClick={(e) => {
            setStep(index);
            e.currentTarget.form?.querySelector<HTMLElement>(selector)?.focus();
          }}
        >
          {index + 1}
        </button>
      ))}
      <button
        type="button"
        onClick={(e) => {
          const field = e.currentTarget.form?.querySelector<HTMLElement>(
            sequence[step][0],
          );
          if (field?.matches(":invalid")) {
            (field as HTMLInputElement).reportValidity();
            return;
          }
          const next = Math.min(step + 1, sequence.length - 1);
          setStep(next);
          e.currentTarget.form
            ?.querySelector<HTMLElement>(sequence[next][0])
            ?.focus();
        }}
      >
        {step === sequence.length - 1 ? "К действию" : "Далее"}
      </button>
    </div>
  );
}
