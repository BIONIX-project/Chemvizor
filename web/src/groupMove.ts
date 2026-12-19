import type { Inputs, Interval, Lock } from "./api";
import {
  atTime,
  localTime,
  moveError,
  moveWindows,
  sameSlot,
  type Job,
} from "./jobMove";

const ms = Date.parse;
type Range = { lo: number; hi: number };
const duration = (job: Job) => ms(job.end) - ms(job.start);
const dayOf = (slot: Interval) => slot.start.slice(0, 10);

/** Первый элемент всегда тот, за который взяли группу. При сдвиге по
 * времени сохраняем станки. Перетаскивание в другую строку назначает
 * всей группе выбранный станок. Разность начал сохраняется до секунды. */
export function groupSlots(group: Job[], target: Lock) {
  const anchor = group[0];
  const delta = ms(target.start) - ms(anchor.start);
  return group.map((job) =>
    atTime(
      job,
      target.machine_id === anchor.machine_id
        ? job.machine_id
        : target.machine_id,
      ms(job.start) + delta,
    ),
  );
}

/** Убираем старые места всей группы одновременно. Проверка каждого
 * назначения видит остальные уже на новых местах, включая их загрузку. */
export function groupContext(
  inputs: Inputs,
  jobs: Job[],
  group: Job[],
  asOf: string,
  dates: string[],
) {
  const anchor = group[0];
  const ids = new Set(group.map((j) => j.job_id));
  const others = jobs.filter((j) => !ids.has(j.job_id));
  const clean = {
    ...inputs,
    locks: inputs.locks.filter((lock) => !group.some((j) => sameSlot(j, lock))),
  };
  function dayFor(job: Job, day: string) {
    return dates[
      dates.indexOf(day) +
        dates.indexOf(dayOf(job)) -
        dates.indexOf(dayOf(anchor))
    ];
  }
  function check(slots: Lock[]) {
    const placed = [
      ...others,
      ...group.map((job, k) => ({ ...job, ...slots[k] })),
    ];
    for (const [k, job] of group.entries()) {
      const slot = slots[k];
      const error =
        !dates.includes(dayOf(slot)) ||
        dayFor(job, dayOf(slots[0])) !== dayOf(slot)
          ? "Выход за границы периода или дня"
          : moveError(clean, placed, job, slot, asOf);
      if (error)
        return group.length === 1 ? error : job.order_id + " · " + error;
    }
    return "";
  }

  /** Переводим окна каждого участника в диапазоны старта опорной партии.
   * Пересечение даёт общий сдвиг без уплотнения промежутков. Внутри
   * каждого диапазона состав смен постоянен, поэтому проверяем суммарную
   * загрузку и внутренние пересечения на его левой границе. */
  function windows(day: string) {
    if (group.length === 1) return moveWindows(inputs, jobs, anchor, asOf, day);
    const available = new Map<string, Interval[]>();
    const sets = group.map((job) => {
      const date = dayFor(job, day);
      return date
        ? moveWindows(clean, others, job, asOf, date, true)
        : new Map<string, Interval[]>();
    });
    for (const id of sets[0].keys()) {
      let ranges: Range[] = [{ lo: -Infinity, hi: Infinity }];
      for (const [k, job] of group.entries()) {
        const shift = ms(job.start) - ms(anchor.start);
        const gaps =
          sets[k].get(id === anchor.machine_id ? job.machine_id : id) ?? [];
        const next: Range[] = [];
        for (const gap of gaps)
          for (const range of ranges) {
            const lo = Math.max(range.lo, ms(gap.start) - shift);
            const hi = Math.min(range.hi, ms(gap.end) - duration(job) - shift);
            if (lo <= hi) next.push({ lo, hi });
          }
        ranges = next;
        if (!ranges.length) break;
      }
      const valid: Interval[] = [];
      for (const { lo, hi } of ranges) {
        const target = atTime(anchor, id, lo);
        if (lo === hi && sameSlot(anchor, target)) continue;
        if (!check(groupSlots(group, target)))
          valid.push({
            start: target.start,
            end: localTime(hi + duration(anchor)),
          });
      }
      if (valid.length) available.set(id, valid);
    }
    return available;
  }
  return { check, windows, locks: clean.locks };
}
