import { useEffect, useRef, useState } from "react";
import { Dialog } from "@mui/material";
import { Undo2, Redo2, History, Check, X } from "lucide-react";
import type { Preview, Change, Lock } from "./api";

export type GraphStep = {
  before?: Preview;
  after: Preview;
  changes: Change[];
  nextChanges: Change[];
  slots: Lock[];
  kind: "move" | "pin" | "unpin" | "calculate";
  time: number;
};
const names = {
  move: "перенос",
  pin: "закрепление",
  unpin: "снятие",
  calculate: "пересчёт",
};
const titles = {
  move: "Перенос",
  pin: "Закрепление",
  unpin: "Снятие закрепления",
  calculate: "Пересчёт",
};
const clock = (s: string) => s.slice(11, s.slice(17, 19) === "00" ? 16 : 19);
function description(step: GraphStep) {
  const first = step.slots[0];
  if (!first) return "Обновление расчёта";
  const ids = [...new Set(step.slots.map((slot) => slot.order_id))];
  return (
    ids.slice(0, 3).join(", ") +
    (ids.length > 3 ? " и ещё " + (ids.length - 3) : "") +
    " · " +
    first.machine_id +
    " · " +
    first.start.slice(8, 10) +
    "." +
    first.start.slice(5, 7) +
    " " +
    clock(first.start) +
    "–" +
    clock(first.end)
  );
}

/** Горячие клавиши работают только на плане. Не перехватываем системную
 * отмену в полях, при редактировании в диалогах и во время жеста. */
export function GraphHistory({
  steps,
  index,
  enabled,
  go,
}: {
  steps: GraphStep[];
  index: number;
  enabled: boolean;
  go: (index: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const current = useRef<HTMLButtonElement>(null);
  const previous = steps[index - 1],
    next = steps[index];
  const undo = previous ? "Отменить " + names[previous.kind] : "Отменить";
  const redo = next ? "Повторить " + names[next.kind] : "Повторить";
  useEffect(() => {
    if (!enabled || open) return;
    function shortcut(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.isComposing ||
        e.altKey ||
        (!e.ctrlKey && !e.metaKey)
      )
        return;
      if (
        e.target instanceof Element &&
        e.target.closest(
          "input,textarea,select,[contenteditable]:not([contenteditable=false]),[role=textbox]",
        )
      )
        return;
      if (
        document.querySelector(
          "[role=dialog],[role=menu],.moveHint,.jobMarquee,.scheduleBoard button:active",
        )
      )
        return;
      const z = e.code === "KeyZ" || e.key.toLowerCase() === "z";
      const y = e.code === "KeyY" || e.key.toLowerCase() === "y";
      if (!z && !y) return;
      e.preventDefault();
      const forward = y || e.shiftKey;
      if (forward ? next : previous) go(index + (forward ? 1 : -1));
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [enabled, open, index, go, previous, next]);
  return (
    <>
      <div
        className="graphHistoryBar"
        role="group"
        aria-label="Действия на графике"
      >
        <button
          aria-label={undo}
          title={undo + " (Ctrl+Z)"}
          disabled={!enabled || !previous}
          onClick={() => go(index - 1)}
        >
          <Undo2 />
        </button>
        <button
          aria-label={redo}
          title={redo + " (Ctrl+Y)"}
          disabled={!enabled || !next}
          onClick={() => go(index + 1)}
        >
          <Redo2 />
        </button>
        <button
          aria-label="История действий"
          title="История действий"
          disabled={!steps.length}
          onClick={() => setOpen(true)}
        >
          <History />
        </button>
      </div>
      <Dialog
        className="graphHistory"
        open={open}
        onClose={() => setOpen(false)}
        aria-labelledby="graph-history-title"
        fullWidth
        maxWidth="sm"
        slotProps={{
          transition: {
            onEntered: () =>
              current.current?.scrollIntoView({ block: "nearest" }),
          },
        }}
      >
        <div className="line">
          <h2 id="graph-history-title">История действий</h2>
          <button aria-label="Закрыть" onClick={() => setOpen(false)}>
            <X />
          </button>
        </div>
        <p>
          Выберите шаг, чтобы восстановить план. Новая правка заменит все шаги
          после выбранного.
        </p>
        <div className="graphSteps">
          {Array.from({ length: steps.length + 1 }, (_, n) => {
            const step = steps[n - 1];
            return (
              <button
                key={n}
                ref={n === index ? current : null}
                aria-current={n === index ? "step" : undefined}
                disabled={!enabled}
                onClick={() => {
                  setOpen(false);
                  go(n);
                }}
              >
                <span>{n}</span>
                <span>
                  <b>
                    {step
                      ? titles[step.kind] +
                        (step.slots.length > 1
                          ? " · заданий " + step.slots.length
                          : "")
                      : "Исходный план"}
                  </b>
                  <small>
                    {step
                      ? description(step)
                      : "До первого действия на графике"}
                  </small>
                </span>
                {n === index ? (
                  <Check aria-label="Текущее состояние" />
                ) : (
                  step && (
                    <time>
                      {new Date(step.time).toLocaleTimeString("ru-RU")}
                    </time>
                  )
                )}
              </button>
            );
          })}
        </div>
        <p role="status">
          Шаг {index} из {steps.length} · Текущий черновик
        </p>
      </Dialog>
    </>
  );
}
