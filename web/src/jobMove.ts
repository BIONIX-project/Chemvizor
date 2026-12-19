import type { Inputs, Interval, Lock, Result } from "./api";

export type Job = Result["jobs"][number];
const ms = Date.parse;
const stepMinutes = 5;
const stepMs = stepMinutes * 60000;
export const localTime = (timestamp: number) =>
  new Date(timestamp + 3 * 3600000).toISOString().slice(0, 19) + "+03:00";

export function sameSlot(a: Lock, b: Lock) {
  return (
    a.machine_id === b.machine_id &&
    a.order_id === b.order_id &&
    a.qty === b.qty &&
    ms(a.start) === ms(b.start) &&
    ms(a.end) === ms(b.end)
  );
}

/** Горизонтальное смещение округляем до пяти минут. При смене только
 * станка сохраняем исходные секунды и длительность без округления. */
export function destination(
  job: Job,
  machine_id: string,
  deltaMinutes: number,
): Lock {
  const start =
    Math.abs(deltaMinutes) >= stepMinutes / 2
      ? Math.round((ms(job.start) + deltaMinutes * 60000) / stepMs) * stepMs
      : ms(job.start);
  return atTime(job, machine_id, start);
}

export function atTime(job: Job, machine_id: string, start: number): Lock {
  return {
    machine_id,
    order_id: job.order_id,
    qty: job.qty,
    start: localTime(start),
    end: localTime(start + ms(job.end) - ms(job.start)),
  };
}

/** Проверяем полуоткрытые интервалы в местном времени завода.
 * Полезные минуты ограничивают суммарную работу, а не конец смены. */
export function moveError(
  inputs: Inputs,
  jobs: Job[],
  job: Job,
  slot: Lock,
  asOf: string,
) {
  const start = ms(slot.start),
    end = ms(slot.end);
  const day = slot.start.slice(0, 10);
  const morning = ms(day + "T08:00:00+03:00");
  const shift = start < morning + 8 * 3600000 ? morning : morning + 8 * 3600000;
  const until = shift + 8 * 3600000;
  if (job.operation !== "production")
    return "Перенос доступен только для выпуска";
  if (ms(job.start) < ms(asOf) || start < ms(asOf))
    return "Нельзя менять прошлое или начатое задание";
  if (!(start >= shift && start < end && end <= until))
    return "Задание должно помещаться в одну смену";
  const order = inputs.orders.find((o) => o.order_id === job.order_id);
  if (order && day > order.ship_date) return "Дата позже срока отгрузки";
  const product = inputs.skus.find((s) => s.sku === order?.sku);
  const machine = inputs.machines.find((m) => m.machine_id === slot.machine_id);
  if (
    !machine ||
    !product ||
    ![product.primary, ...product.alternatives].includes(machine.machine_id)
  )
    return "Станок не подходит для этой продукции";
  if (product.requires_scan && !machine.scanner)
    return "Нужен станок со сканером";
  const overlaps = (x: Inputs["outages"][number] | Lock) =>
    x.machine_id === slot.machine_id && ms(x.start) < end && ms(x.end) > start;
  if (inputs.outages.some(overlaps)) return "В это время запланирован простой";
  const others = jobs.filter(
    (j) => j.job_id !== job.job_id && j.machine_id === slot.machine_id,
  );
  const busy = others.find(overlaps);
  if (busy) return "Пересечение с " + busy.order_id;
  if (
    inputs.locks.some(
      (x) => !sameSlot(x, job) && !sameSlot(x, slot) && overlaps(x),
    )
  )
    return "Время занято закреплением";
  const used = others.reduce(
    (sum, j) =>
      sum +
      Math.max(0, Math.min(until, ms(j.end)) - Math.max(shift, ms(j.start))),
    0,
  );
  if (used + end - start > inputs.settings.useful_min * 60000)
    return "Превышено полезное время смены";
  return "";
}

/** Даже корректный локально перенос может ухудшить обеспеченность персоналом.
 * Уже существующие проблемы не должны мешать независимым правкам. */
export function previewError(
  before: Result,
  after: Result,
  slot: Lock | Lock[],
) {
  if (
    !(Array.isArray(slot) ? slot : [slot]).every((s) =>
      after.jobs.some((j) => j.locked && sameSlot(j, s)),
    )
  )
    return "Расчёт не подтвердил закрепление";
  const remaining = [...before.conflicts];
  for (const c of after.conflicts) {
    if (c.severity !== "blocking") continue;
    const index = remaining.findIndex(
      (b) =>
        b.severity === c.severity &&
        b.code === c.code &&
        b.order_id === c.order_id &&
        b.machine_id === c.machine_id &&
        b.area === c.area &&
        (b.missing ?? 0) >= (c.missing ?? 0) &&
        (b.message === c.message || c.missing !== null),
    );
    if (index < 0) return c.message || "Новый конфликт в плане";
    remaining.splice(index, 1);
  }
  return "";
}

/** Вычитаем занятые интервалы из каждой смены без округления на сетку.
 * Внутри одного разрыва ограничения станка и суммарная загрузка постоянны,
 * поэтому достаточно проверить размещение у его левой границы. */
export function moveWindows(
  inputs: Inputs,
  jobs: Job[],
  job: Job,
  asOf: string,
  day = job.start.slice(0, 10),
  includeOrigin = false,
) {
  const available = new Map<string, Interval[]>();
  const order = inputs.orders.find((o) => o.order_id === job.order_id);
  const sku = inputs.skus.find((s) => s.sku === order?.sku);
  if (!sku) return available;
  const morning = ms(day + "T08:00:00+03:00");
  const shift = 8 * 3600000;
  const duration = ms(job.end) - ms(job.start);
  const busy = [
    ...jobs.filter((j) => j.job_id !== job.job_id),
    ...inputs.outages,
    ...inputs.locks.filter((lock) => !sameSlot(lock, job)),
  ].filter((x) => ms(x.end) > morning && ms(x.start) < morning + 2 * shift);
  for (const id of new Set([sku.primary, ...sku.alternatives])) {
    const blocks = busy
      .filter((x) => x.machine_id === id)
      .sort((a, b) => ms(a.start) - ms(b.start));
    const windows: Interval[] = [];
    for (const begin of [morning, morning + shift]) {
      const until = begin + shift;
      let cursor = Math.max(begin, ms(asOf));
      function gap(end: number) {
        if (end - cursor < duration) return;
        const slot = atTime(job, id, cursor);
        if (!includeOrigin && end - cursor === duration && sameSlot(job, slot))
          return;
        if (!moveError(inputs, jobs, job, slot, asOf))
          windows.push({ start: slot.start, end: localTime(end) });
      }
      for (const block of blocks) {
        if (ms(block.start) >= until) break;
        gap(ms(block.start));
        cursor = Math.max(cursor, ms(block.end));
      }
      gap(until);
    }
    if (windows.length) available.set(id, windows);
  }
  return available;
}

/** Расстояние измеряем до допустимого начала партии, поэтому правый край
 * окна притягивает конец задания. Внутри окна сохраняем сетку, кроме зоны
 * в 10 пикселей у края. При равном расстоянии выбираем раннее окно. */
export function snapDestination(
  job: Job,
  id: string,
  deltaMinutes: number,
  minutesPerPixel: number,
  windows: Interval[],
  visible: (slot: Interval) => boolean = () => true,
) {
  const grid = destination(job, id, deltaMinutes);
  const raw = ms(job.start) + deltaMinutes * 60000;
  const duration = ms(job.end) - ms(job.start);
  let nearest:
    { slot: Lock; edge: "start" | "end"; distance: number } | undefined;
  for (const window of windows) {
    const first = ms(window.start),
      last = ms(window.end) - duration;
    const edge = raw - first <= last - raw ? "start" : "end";
    const start = edge === "start" ? first : last;
    const distance = Math.abs(start - raw);
    if (
      ms(grid.start) >= first &&
      ms(grid.start) <= last &&
      distance > 10 * minutesPerPixel * 60000
    )
      return { slot: grid };
    const slot = atTime(job, id, start);
    if (visible(slot) && (!nearest || distance < nearest.distance))
      nearest = { slot, edge, distance };
  }
  if (!nearest || sameSlot(nearest.slot, job)) return { slot: grid };
  return { slot: nearest.slot, edge: nearest.edge };
}

/** В календаре каждая ячейка задаёт только станок и дату. Выбираем
 * ближайшее к исходному времени начало, сохраняя длительность до секунды.
 * Окна упорядочены, поэтому при равенстве расстояний остаётся раннее. */
export function calendarDestination(
  job: Job,
  id: string,
  day: string,
  windows: Interval[],
) {
  const preferred = ms(day + job.start.slice(10));
  const duration = ms(job.end) - ms(job.start);
  let nearest = preferred;
  let distance = Infinity;
  for (const window of windows) {
    const candidate = Math.max(
      ms(window.start),
      Math.min(preferred, ms(window.end) - duration),
    );
    const delta = Math.abs(candidate - preferred);
    if (delta < distance) {
      nearest = candidate;
      distance = delta;
    }
  }
  return atTime(job, id, nearest);
}
