import { useLayoutEffect, useState, type RefObject } from "react";
import { api, demo, type Result, type User } from "./api";

type Stage = "start" | "order" | "review" | "done";
type Outcome = Pick<Result, "jobs" | "needs">;

/** Черновик живёт только в модальном окне. При выходе React удаляет все поля.
 * В расчёт передаётся только тираж, без данных рабочей книги и ключа сохранения. */
export function Practice({
  session,
  heading,
  exit,
}: {
  session: User;
  heading: RefObject<HTMLHeadingElement | null>;
  exit: () => void;
}) {
  const [stage, setStage] = useState<Stage>("start");
  const [qty, setQty] = useState("");
  const [result, setResult] = useState<Outcome>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  useLayoutEffect(() => {
    heading.current?.focus();
    heading.current?.closest(".trainingBody")?.scrollTo(0, 0);
  }, [stage, heading]);

  async function calculate() {
    setPending(true);
    setError("");
    try {
      const data = await api<Outcome>("/training/calculate", session, {
        qty: Number(qty),
      });
      if (!data.needs[0] || !data.jobs.length)
        throw new Error("План не содержит заданий");
      setResult(data);
      setStage("done");
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Расчёт недоступен. Попробуйте ещё раз.",
      );
    } finally {
      setPending(false);
    }
  }

  const need = result?.needs[0];
  return (
    <div className="trainingScreen practice">
      <p className="trainingEyebrow">
        Тренажёр · {demo ? "Демонстрация" : "Учебная смена"} · 10 декабря 2026
      </p>
      <h2 id="training-title" tabIndex={-1} ref={heading}>
        {
          {
            start: "1. Откройте заказ",
            order: "2. Заполните карточку",
            review: "3. Рассчитайте план",
            done: "Учебный план рассчитан",
          }[stage]
        }
      </h2>
      <small>
        Рабочие данные не меняются. При выходе учебный заказ исчезнет.
      </small>
      {stage === "start" && (
        <>
          <p>
            Клиент заказал 600 пакетов к 11 декабря. На складе есть 60. Создайте
            заказ и узнайте, когда станок закончит работу.
          </p>
          <button className="primary" onClick={() => setStage("order")}>
            Новый заказ
          </button>
        </>
      )}
      {stage === "order" && (
        <form
          autoComplete="off"
          onSubmit={(event) => {
            event.preventDefault();
            setStage("review");
          }}
        >
          <p>
            Введите номер TR-01, выберите товар и укажите весь заказ. Остаток
            вычтет планировщик.
          </p>
          <label>
            Номер заказа
            <input
              required
              pattern="TR-01"
              title="Введите TR-01"
              defaultValue={qty ? "TR-01" : ""}
            />
          </label>
          <label>
            Товар
            <select required defaultValue={qty ? "DEMO" : ""}>
              <option value="">Выберите товар</option>
              <option value="DEMO">Пакет</option>
            </select>
          </label>
          <label>
            Количество, шт.
            <input
              type="number"
              min="120"
              max="1200"
              required
              value={qty}
              onChange={(event) => setQty(event.target.value)}
            />
          </label>
          <small>
            Для первого расчёта введите 600. Можно попробовать от 120 до 1 200
            штук.
          </small>
          <button className="primary">Создать учебный заказ</button>
        </form>
      )}
      {stage === "review" && (
        <>
          <strong>TR-01 · Пакет · {qty} шт.</strong>
          <p>
            Отгрузка 11 декабря. Проверьте количество и нажмите «Пересчитать».
            Станок выпускает 6 пакетов в минуту.
          </p>
          {error && <p role="alert">{error}</p>}
          <button className="primary" disabled={pending} onClick={calculate}>
            {pending ? "Расчёт…" : "Пересчитать"}
          </button>
        </>
      )}
      {stage === "done" && need && (
        <>
          <p>
            Из {qty} шт. со склада взяли {need.allocated_pcs}. В производство
            нужно передать {need.produce_pcs} шт.
          </p>
          {result?.jobs.map((job) => (
            <strong className="trainingNote" key={job.job_id}>
              {job.machine_id} · {job.start.slice(11, 16)}–
              {job.end.slice(11, 16)} · {job.qty} шт.
            </strong>
          ))}
          <p>
            В плане {need.scheduled_pcs} шт. Время работы – {need.runtime_min}{" "}
            мин. Вне плана – {need.unplanned_pcs} шт.
          </p>
          <button className="primary" onClick={exit}>
            Закончить практику
          </button>
        </>
      )}
      {(stage === "review" || stage === "done") && (
        <button
          disabled={pending}
          onClick={() => {
            setError("");
            setStage("order");
          }}
        >
          Изменить заказ
        </button>
      )}
    </div>
  );
}
