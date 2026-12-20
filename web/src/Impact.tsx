import { Dialog } from "@mui/material";
import type { Preview, Result, Change } from "./api";
import type { Config } from "./forms";

export type Comparison = {
  before?: Result;
  choices: Preview[];
  list: Change[];
  config: Config;
};
const strategies = [
  "Соблюдение сроков",
  "Максимальная выработка",
  "Минимальный наём",
];
function metrics(r: Result) {
  return [
    r.needs.reduce((n, x) => n + x.scheduled_pcs, 0),
    r.needs.filter((x) => x.unplanned_pcs > 0).length,
    r.needs.reduce((n, x) => n + x.unplanned_pcs, 0),
    r.hires.reduce((n, h) => n + h.hours * (h.people.men + h.people.women), 0),
    r.staff.reduce((n, x) => n + x.missing.men + x.missing.women, 0),
    r.conflicts.filter((c) => c.severity === "blocking").length,
  ];
}
export function Impact({
  data,
  close,
  choose,
}: {
  data: Comparison;
  close: () => void;
  choose: (p: Preview) => void;
}) {
  const { before, choices } = data;
  const names = choices.length === 1 ? ["Учебный вариант"] : strategies;
  const old = before && metrics(before);
  const scores = choices.map((p) => metrics(p.result));
  return (
    <Dialog
      open
      onClose={close}
      maxWidth="lg"
      fullWidth
      aria-labelledby="impact-title"
    >
      <div className="intake">
        <h2 id="impact-title">Что изменится?</h2>
        <p>
          Сравнение с текущим расчётом. Выбор откроет черновик. Сохранённая
          версия останется прежней.
        </p>
        {scores.length > 1 && scores.every((s) => s.every((v, k) => v === scores[0][k])) && (
          <p>
            По основным показателям варианты равноценны. Размещение заданий
            можно проверить в подробностях.
          </p>
        )}
        <div className="reviewGrid">
          <table>
            <thead>
              <tr>
                <th>Показатель</th>
                <th>Сейчас</th>
                {names.map((n) => (
                  <th key={n}>{n}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                "Выпуск, шт.",
                "Заказов вне плана полностью или частично",
                "Вне плана, шт.",
                "Наём, чел.·ч",
                "Не хватает людей, выходов",
                "Блокирующих проблем",
              ].map((label, i) => (
                <tr key={label}>
                  <td>{label}</td>
                  <td>{old?.[i].toLocaleString("ru") ?? "–"}</td>
                  {scores.map((a, j) => {
                    const d = old ? a[i] - old[i] : 0;
                    return (
                      <td key={j}>
                        <b>{a[i].toLocaleString("ru")}</b>{" "}
                        {d !== 0 && (
                          <small>
                            ({d > 0 ? "+" : ""}
                            {d.toLocaleString("ru")})
                          </small>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr>
                <td colSpan={2}>Проверить последствия</td>
                {choices.map((p) => (
                  <td key={p.preview_id}>
                    <details>
                      <summary>Подробнее</summary>
                      {p.result.conflicts.map((c, k) => (
                        <p key={k}>
                          {c.order_id ?? c.area} {c.message} · {c.action}
                        </p>
                      ))}
                      {p.result.hires.map((h, k) => (
                        <p key={k}>
                          {h.start.slice(0, 16).replace("T", " ")} · {h.area} ·
                          нанять {h.people.men + h.people.women} на {h.hours} ч
                        </p>
                      ))}
                      {[
                        ...new Set(
                          [...(before?.jobs ?? []), ...p.result.jobs].map(
                            (j) => j.order_id,
                          ),
                        ),
                      ].map((id) => {
                        const show = (r?: Result) =>
                          r?.jobs
                            .filter((x) => x.order_id === id)
                            .map(
                              (x) =>
                                x.machine_id +
                                " " +
                                x.start.slice(5, 16).replace("T", " ") +
                                " (" +
                                x.qty +
                                ")",
                            )
                            .join(", ") || "–";
                        const a = show(before),
                          b = show(p.result);
                        return (
                          a !== b && (
                            <p key={id}>
                              {id} · {a} → {b}
                            </p>
                          )
                        );
                      })}
                    </details>
                  </td>
                ))}
              </tr>
              <tr>
                <td colSpan={2}>
                  <button onClick={close}>Отмена</button>
                </td>
                {choices.map((p, j) => (
                  <td key={p.preview_id}>
                    <button
                      className="primary"
                      aria-label={"Выбрать · " + names[j]}
                      onClick={() => choose(p)}
                    >
                      Выбрать
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <small>
          Расчёты учитывают приоритет клиента и закрепления. Это эвристики,
          результаты могут совпадать. При нехватке ресурсов проверьте замечания
          до сохранения.
        </small>
      </div>
    </Dialog>
  );
}
