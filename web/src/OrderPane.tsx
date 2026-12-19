import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

const storageKey = "bionix.orderWidth";
function rememberedWidth() {
  try {
    const saved = Number(localStorage.getItem(storageKey));
    return Number.isFinite(saved) && saved > 0 ? saved : 0;
  } catch {
    return 0;
  }
}

/** Ширина в пикселях ограничена шириной рабочей области. При сужении окна
 * предпочтение сохраняется, чтобы при возврате на большой экран восстановить его. */
export function OrderPane({ children }: { children: ReactNode }) {
  const pane = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; width: number } | null>(null);
  const [available, measure] = useState(0);
  const [preferred, setPreferred] = useState(rememberedWidth);
  const [preview, setPreview] = useState<number>();
  useLayoutEffect(() => {
    const parent = pane.current!.parentElement!;
    const observer = new ResizeObserver(([entry]) =>
      measure(entry.contentRect.width),
    );
    observer.observe(parent);
    return () => observer.disconnect();
  }, []);
  const min = 280;
  const max = Math.max(
    min,
    Math.min(780, available - 350, Math.round(available * 0.55)),
  );
  const clamp = (n: number) => Math.max(min, Math.min(n, max));
  const width = clamp(
    preview ??
      (preferred || Math.min(460, Math.max(315, Math.round(available * 0.3)))),
  );
  function commit(value: number) {
    setPreferred(value);
    try {
      localStorage.setItem(storageKey, String(value));
    } catch {
      /* При запрете хранения ширина остаётся в состоянии компонента. */
    }
  }
  function cancel() {
    drag.current = null;
    setPreview(undefined);
  }
  return (
    <div ref={pane} className="orderPane" style={{ width }}>
      <div
        role="separator"
        aria-label="Ширина панели заказа"
        aria-orientation="vertical"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={width}
        aria-valuetext={width + " пикселей"}
        className="paneGrip"
        tabIndex={0}
        title="Перетащите или используйте стрелки. Двойной щелчок сбрасывает ширину"
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { id: e.pointerId, x: e.clientX, width };
        }}
        onPointerMove={(e) => {
          const start = drag.current;
          if (start?.id === e.pointerId)
            setPreview(clamp(start.width + start.x - e.clientX));
        }}
        onPointerUp={(e) => {
          const start = drag.current;
          if (start?.id !== e.pointerId) return;
          commit(clamp(start.width + start.x - e.clientX));
          cancel();
        }}
        onLostPointerCapture={cancel}
        onPointerCancel={cancel}
        onDoubleClick={() => commit(0)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            cancel();
            return;
          }
          const step = e.shiftKey ? 48 : 12;
          const target: Record<string, number> = {
            ArrowLeft: width + step,
            ArrowRight: width - step,
            Home: min,
            End: max,
            Enter: 0,
          };
          if (!(e.key in target)) return;
          e.preventDefault();
          commit(e.key === "Enter" ? 0 : clamp(target[e.key]));
        }}
      />
      {children}
    </div>
  );
}
