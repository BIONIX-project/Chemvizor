import type { Inputs, Result, Interval } from "./api";

const hour = 3600000;
type Range = { start: number; end: number };

/** Обрезаем интервалы границами смены и считаем объединение в миллисекундах.
 * Перекрытия не должны увеличивать занятость или давать отрицательный остаток. */
function occupied(items: Interval[], start: number, end: number) {
  const ranges: Range[] = [];
  for (const item of items
    .map((i) => ({
      start: Math.max(start, Date.parse(i.start)),
      end: Math.min(end, Date.parse(i.end)),
    }))
    .sort((a, b) => a.start - b.start)) {
    if (!(item.end > item.start)) continue;
    const prev = ranges.at(-1);
    if (prev && prev.end >= item.start) prev.end = Math.max(prev.end, item.end);
    else ranges.push(item);
  }
  return ranges.reduce((sum, r) => sum + r.end - r.start, 0);
}

/** Календарная загрузка соответствует шкале графика в Волгограде, включая обе
 * смены. Полезное время является отдельным параметром планировщика. */
export function machineLoad(
  day: string,
  id: string,
  inputs: Pick<Inputs, "outages" | "locks">,
  result?: Pick<Result, "jobs">,
) {
  const start = Date.parse(day + "T08:00:00+03:00");
  const end = start + 16 * hour;
  const forDay = <T extends Interval & { machine_id: string }>(list: T[]) =>
    list
      .filter(
        (j) =>
          j.machine_id === id &&
          Date.parse(j.start) < end &&
          Date.parse(j.end) > start,
      )
      .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
  const jobs = forDay(result?.jobs ?? []);
  const stops = forDay(inputs.outages);
  const locks = forDay(inputs.locks);
  const shifts = [0, 1].map((index) => {
    const from = start + index * 8 * hour;
    const to = from + 8 * hour;
    const work = occupied(jobs, from, to);
    const downtime = occupied(stops, from, to);
    const busy = occupied([...jobs, ...stops], from, to);
    return {
      work,
      downtime,
      free: to - from - busy,
      overlap: work + downtime - busy,
    };
  });
  const work = shifts[0].work + shifts[1].work;
  return {
    jobs,
    stops,
    locks,
    shifts,
    work,
    ratio: work / (end - start),
    start,
    end,
  };
}
