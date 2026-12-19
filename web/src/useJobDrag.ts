import type { JobLocks } from "./JobLocks";
import { useMarquee } from "./useMarquee";
import { groupContext, groupSlots } from "./groupMove";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Inputs, Interval, Lock, Result } from "./api";
import {
  calendarDestination,
  snapDestination,
  type moveWindows,
  sameSlot,
  type Job,
} from "./jobMove";

export type DragOptions = {
  locks: JobLocks;
  inputs: Inputs;
  result?: Result;
  movable: (job: Job) => boolean;
  relocate: (group: Job[], slot: Lock) => void;
  selection: {
    replace: (jobs: Job[]) => void;
    active: boolean;
    jobs: Job[];
    toggle: (job: Job) => void;
  };
  asOf: string;
};
type Point = PointerEvent<HTMLButtonElement>;
type Ghost = {
  edge?: "start" | "end";
  slot: Lock;
  slots: Lock[];
  error: string;
  x: number;
  y: number;
};

/** Захват указателя сохраняет связь с исходной кнопкой при переходе
 * между строками. Смещение считаем от точки захвата, включая подпись. */
export function useJobDrag(
  options: DragOptions,
  mode:
    | { span: number; visible: (slot: Interval) => boolean }
    | { dates: string[] },
) {
  const marquee = useMarquee(options);
  const calendar = "dates" in mode;
  const { inputs, result, movable, relocate, asOf, selection } = options;
  const start = useRef<{
    x: number;
    y: number;
    id: number;
    width: number;
    group: Job[];
    context: ReturnType<typeof groupContext>;
    refresh?: (alt: boolean) => void;
    choices?: Map<string, ReturnType<typeof moveWindows>>;
  } | null>(null);
  const dragged = useRef(false);
  const frame = useRef(0);
  const [choices, setChoices] =
    useState<Map<string, ReturnType<typeof moveWindows>>>();
  const [ghost, show] = useState<Ghost>();
  const [notice, notify] = useState("");
  function cancel() {
    cancelAnimationFrame(frame.current);
    setChoices(undefined);
    start.current = null;
    show(undefined);
  }
  useEffect(() => {
    function keyboard(e: KeyboardEvent) {
      if (e.key === "Alt") start.current?.refresh?.(e.type === "keydown");
      if (e.key === "Escape") cancel();
    }
    window.addEventListener("keydown", keyboard);
    window.addEventListener("keyup", keyboard);
    window.addEventListener("blur", cancel);
    return () => {
      cancelAnimationFrame(frame.current);
      window.removeEventListener("keydown", keyboard);
      window.removeEventListener("keyup", keyboard);
      window.removeEventListener("blur", cancel);
    };
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => notify(""), 4500);
    return () => clearTimeout(timer);
  }, [notice]);
  function handlers(job: Job) {
    const selected = marquee.selected(job);
    const enabled =
      movable(job) &&
      (!selection.active || (selected && selection.jobs.every(movable)));
    function position(e: Point, alt = e.altKey) {
      const initial = start.current;
      if (!initial || initial.id !== e.pointerId || !result) return;
      const dx = e.clientX - initial.x;
      if (!dragged.current && Math.hypot(dx, e.clientY - initial.y) < 5) return;
      if (!initial.choices) {
        const dates = calendar ? mode.dates : [job.start.slice(0, 10)];
        initial.choices = new Map(
          dates.map((day) => [day, initial.context.windows(day)]),
        );
        if (calendar)
          initial.choices.get(job.start.slice(0, 10))?.delete(job.machine_id);
        setChoices(initial.choices);
      }
      dragged.current = true;
      if (calendar) {
        const cell = document
          .elementFromPoint(e.clientX, e.clientY)
          ?.closest("td")
          ?.querySelector<HTMLElement>(".slot[data-day]");
        const day = cell?.dataset.day,
          id = cell?.dataset.machine;
        if (
          !day ||
          !id ||
          (day === job.start.slice(0, 10) && id === job.machine_id)
        )
          return;
        const windows = initial.choices.get(day)?.get(id) ?? [];
        const slot = calendarDestination(job, id, day, windows);
        const slots = groupSlots(initial.group, slot);
        const reason = initial.context.check(slots);
        return {
          slot,
          slots,
          error: reason || (windows.length ? "" : "Нет свободного интервала"),
          x: Math.max(8, Math.min(innerWidth - 300, e.clientX + 12)),
          y: Math.max(8, e.clientY - 96),
        };
      }
      const { span, visible } = mode;
      const row = document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest<HTMLElement>("[data-machine]");
      const bars = row?.querySelector(".bars")?.getBoundingClientRect();
      if (!bars || !row || e.clientX < bars.left || e.clientX > bars.right)
        return;
      const id = row.dataset.machine!;
      const scale = span / initial.width;
      const { slot, edge } = snapDestination(
        job,
        id,
        dx * scale,
        scale,
        alt ? [] : (initial.choices.get(job.start.slice(0, 10))?.get(id) ?? []),
        visible,
      );
      const slots = groupSlots(initial.group, slot);
      return {
        slot,
        slots,
        edge,
        error: initial.context.check(slots),
        x: Math.max(8, Math.min(innerWidth - 300, e.clientX + 12)),
        y: Math.max(8, e.clientY - 80),
      };
    }
    return {
      "data-job-id": job.job_id,
      onContextMenu: (e: React.MouseEvent<HTMLButtonElement>) =>
        options.locks.context(e, job),
      "data-movable": enabled || undefined,
      "data-selected-job": selected || undefined,
      "aria-pressed": selection.active ? selected : undefined,
      onPointerDown(e: Point) {
        if (!e.isPrimary || e.button !== 0) return;
        dragged.current = false;
        notify("");
        if (!enabled || !result) {
          if (selected && selection.jobs.some((j) => !movable(j)))
            notify("Сначала снимите закрепление с выбранных заданий");
          return;
        }
        const group = [
          job,
          ...selection.jobs.filter((j) => j.job_id !== job.job_id),
        ];
        const dates = calendar ? mode.dates : [job.start.slice(0, 10)];
        start.current = {
          group,
          context: groupContext(inputs, result.jobs, group, asOf, dates),
          x: e.clientX,
          y: e.clientY,
          id: e.pointerId,
          width: e.currentTarget.parentElement!.clientWidth,
        };
        e.currentTarget.setPointerCapture(e.pointerId);
      },
      onPointerMove(e: Point) {
        if (!start.current) return;
        cancelAnimationFrame(frame.current);
        // Обновляем подсказку и при неподвижном указателе.
        let alt = e.altKey;
        start.current.refresh = (pressed) => {
          alt = pressed;
          show(position(e, alt));
        };
        show(position(e));
        const viewport = e.currentTarget.closest(
          calendar ? ".scroll" : ".timeline",
        );
        if (!dragged.current || !viewport) return;
        // Прокручиваем только таблицу при удержании у края. Под неподвижным
        // курсором станок меняется, поэтому заново проверяем пересечения.
        function scrollEdge() {
          if (!start.current || !viewport) return;
          const box = viewport.getBoundingClientRect();
          if (
            e.clientX < box.left ||
            e.clientX > box.right ||
            e.clientY < box.top ||
            e.clientY > box.bottom
          )
            return;
          const top =
            viewport
              .querySelector(calendar ? "thead th" : ".axis")
              ?.getBoundingClientRect().bottom ?? box.top;
          const step =
            e.clientY < top + 18 ? -6 : e.clientY > box.bottom - 24 ? 6 : 0;
          const left = viewport.scrollLeft;
          if (calendar) {
            const sticky =
              viewport.querySelector("tbody td")?.getBoundingClientRect()
                .right ?? box.left;
            viewport.scrollLeft +=
              e.clientX < sticky + 14 ? -8 : e.clientX > box.right - 22 ? 8 : 0;
          }
          const before = viewport.scrollTop;
          viewport.scrollTop += step;
          show(position(e, alt));
          if (viewport.scrollTop !== before || viewport.scrollLeft !== left)
            frame.current = requestAnimationFrame(scrollEdge);
        }
        frame.current = requestAnimationFrame(scrollEdge);
      },
      onPointerUp(e: Point) {
        const group = start.current?.group;
        const target = position(e);
        cancel();
        if (!target || sameSlot(job, target.slot)) return;
        if (target.error) notify(target.error);
        else if (group) relocate(group, target.slot);
      },
      onPointerCancel: cancel,
      onLostPointerCapture: cancel,
      onClickCapture(e: React.MouseEvent) {
        const toggle = selection.active || e.ctrlKey || e.metaKey;
        if (toggle || (dragged.current && e.detail)) {
          e.preventDefault();
          e.stopPropagation();
          if (toggle && !(dragged.current && e.detail)) {
            if (options.locks.allowed(job)) selection.toggle(job);
            else notify("Задание недоступно для переноса");
          }
        }
        dragged.current = false;
      },
    };
  }
  return {
    handlers,
    marquee,
    ghost,
    notice,
    choices,
    windows: choices?.values().next().value,
    dragging: !!choices,
  };
}
