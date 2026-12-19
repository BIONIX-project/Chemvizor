import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import type { DragOptions } from "./useJobDrag";
import type { Job } from "./jobMove";

type Frame = {
  left: number;
  top: number;
  width: number;
  height: number;
  jobs: Set<Job>;
};

/** Начало рамки и границы кнопок храним в координатах содержимого.
 * При прокрутке меняется только конец рамки. Ctrl инвертирует попадания
 * относительно снимка до жеста, поэтому движение туда и обратно обратимо. */
export function useMarquee({ selection, result, locks }: DragOptions) {
  const [frame, setFrame] = useState<Frame>();
  const abort = useRef<() => void>(undefined);
  useEffect(() => () => abort.current?.(), [result]);

  function begin(event: ReactPointerEvent<HTMLDivElement>) {
    if (
      event.pointerType !== "mouse" ||
      event.button !== 0 ||
      !event.isPrimary ||
      !result
    )
      return;
    const hit = event.target as Element;
    if (
      hit.closest("button,a,input,select,.stop") ||
      !(hit.closest(".bars") || hit.closest("td")?.querySelector(".slot"))
    )
      return;
    const box = event.currentTarget;
    const eligible = new Map(
      result.jobs.filter(locks.allowed).map((job) => [job.job_id, job]),
    );
    if (!eligible.size) return;
    event.preventDefault();
    const id = event.pointerId;
    const origin = box.getBoundingClientRect();
    const sx = event.clientX - origin.left + box.scrollLeft,
      sy = event.clientY - origin.top + box.scrollTop;
    const original = new Set(selection.jobs);
    const candidates = Array.from(
      box.querySelectorAll<HTMLElement>("[data-job-id]"),
    ).flatMap((el) => {
      const job = eligible.get(el.dataset.jobId!);
      if (!job) return [];
      const rect = el.getBoundingClientRect();
      const label =
        el.querySelector(".jobCaption")?.getBoundingClientRect() ?? rect;
      const left =
        Math.min(rect.left, label.left) - origin.left + box.scrollLeft;
      const right =
        Math.max(rect.right, label.right) - origin.left + box.scrollLeft;
      const top = rect.top - origin.top + box.scrollTop;
      return [{ job, left, right, top, bottom: top + rect.height }];
    });
    const controller = new AbortController();
    const opts = { signal: controller.signal };
    let x = event.clientX,
      y = event.clientY,
      ctrl = event.ctrlKey || event.metaKey;
    let started = false,
      animation = 0;
    let current = original;

    function finish() {
      controller.abort();
      cancelAnimationFrame(animation);
      abort.current = undefined;
      if (box.hasPointerCapture(id)) box.releasePointerCapture(id);
      setFrame(undefined);
    }
    function draw(scroll = true) {
      cancelAnimationFrame(animation);
      if (!started && Math.hypot(x - event.clientX, y - event.clientY) < 4)
        return;
      started = true;
      const rect = box.getBoundingClientRect();
      const header = box.querySelector(".axis,thead th");
      const sticky = box.querySelector("tbody td,.track:not(.axis)>button");
      const left =
        sticky && getComputedStyle(sticky).position === "sticky"
          ? sticky.getBoundingClientRect().right
          : rect.left;
      const top = header?.getBoundingClientRect().bottom ?? rect.top;
      const right = rect.left + box.clientWidth,
        bottom = rect.top + box.clientHeight;
      const dx = box.scrollLeft,
        dy = box.scrollTop;
      if (scroll) {
        box.scrollLeft += x < left + 12 ? -8 : x > right - 12 ? 8 : 0;
        box.scrollTop += y < top + 12 ? -7 : y > bottom - 12 ? 7 : 0;
      }
      const ox = rect.left - box.scrollLeft,
        oy = rect.top - box.scrollTop;
      const ex = Math.max(left, Math.min(x, right)) - ox,
        ey = Math.max(top, Math.min(y, bottom)) - oy;
      const l = Math.min(sx, ex),
        r = Math.max(sx, ex),
        t = Math.min(sy, ey),
        b = Math.max(sy, ey);
      current = new Set(ctrl ? original : []);
      for (const c of candidates) {
        if (c.left >= r || c.right <= l || c.top >= b || c.bottom <= t)
          continue;
        if (ctrl && original.has(c.job)) current.delete(c.job);
        else current.add(c.job);
      }
      const px = Math.max(left, l + ox),
        py = Math.max(top, t + oy);
      setFrame({
        left: px,
        top: py,
        width: Math.max(0, Math.min(right, r + ox) - px),
        height: Math.max(0, Math.min(bottom, b + oy) - py),
        jobs: current,
      });
      if (dx !== box.scrollLeft || dy !== box.scrollTop)
        animation = requestAnimationFrame(() => draw());
    }
    function update(e: PointerEvent) {
      if (e.pointerId !== id) return;
      x = e.clientX;
      y = e.clientY;
      ctrl = e.ctrlKey || e.metaKey;
      draw(e.type !== "pointerup");
      if (e.type === "pointerup") {
        finish();
        if (started) selection.replace([...current]);
        else if (!ctrl && selection.active) selection.replace([]);
      }
    }
    function keyboard(e: KeyboardEvent) {
      if (e.key === "Escape") finish();
      else if (e.key === "Control" || e.key === "Meta") {
        ctrl = e.ctrlKey || e.metaKey;
        draw(false);
      }
    }
    abort.current = finish;
    box.setPointerCapture(id);
    box.addEventListener("pointermove", update, opts);
    box.addEventListener("pointerup", update, opts);
    box.addEventListener("lostpointercapture", finish, opts);
    box.addEventListener("pointercancel", finish, opts);
    window.addEventListener("blur", finish, opts);
    window.addEventListener("resize", finish, opts);
    window.addEventListener("keydown", keyboard, opts);
    window.addEventListener("keyup", keyboard, opts);
  }
  const selected = (job: Job) =>
    frame ? frame.jobs.has(job) : selection.jobs.includes(job);
  const overlay =
    frame &&
    createPortal(
      <div
        aria-hidden="true"
        className="jobMarquee"
        style={{
          left: frame.left,
          top: frame.top,
          width: frame.width,
          height: frame.height,
        }}
      >
        <span>{frame.jobs.size}</span>
      </div>,
      document.body,
    );
  return { begin, selected, overlay };
}
