import { useLayoutEffect, useRef, type ReactNode } from "react";

/** Подложка следует за активной кнопкой без перемещения текста и фокуса.
 * Размеры пересчитываются и после загрузки шрифта, и при смене масштаба. */
export function Segmented({
  children,
  value,
}: {
  children: ReactNode;
  value: string | boolean;
}) {
  const group = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = group.current;
    const active = root?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!root || !active) return;
    const update = () => {
      root.style.setProperty("--tab-left", active.offsetLeft + "px");
      root.style.setProperty("--tab-top", active.offsetTop + "px");
      root.style.setProperty("--tab-width", active.offsetWidth + "px");
      root.style.setProperty("--tab-height", active.offsetHeight + "px");
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    root
      .querySelectorAll("button")
      .forEach((button) => observer.observe(button));
    return () => observer.disconnect();
  }, [value]);
  return (
    <div ref={group} className="switch">
      {children}
    </div>
  );
}
