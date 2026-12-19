import { groupContext, groupSlots } from "./groupMove";
import { expect, test } from "vitest";
import {
  calendarDestination,
  destination,
  moveError,
  moveWindows,
  previewError,
  snapDestination,
} from "./jobMove";
import { mock, simulate } from "./mock";
import type { Inputs, Book, Result } from "./api";

async function setup() {
  const { items } = (await mock("/imports")) as { items: Book[] };
  const dataset_id = items[0].dataset_id;
  const { inputs } = (await mock("/imports/" + dataset_id)) as {
    inputs: Inputs;
  };
  const asOf = "2026-12-10T07:30:00+03:00";
  const result = simulate(inputs, {
    dataset_id,
    base_version: 0,
    days: 7,
    start_date: "2026-12-10",
    as_of: asOf,
    changes: [],
  });
  const job = result.jobs.find((j) => j.order_id === "ORD-107")!;
  const slot = destination(job, "Ст1", 480);
  return { inputs, job, result, slot, asOf };
}
test("Граница простоя разрешена, пересечение и отсутствие сканера блокируют перенос", async () => {
  const { inputs, job, result, slot, asOf } = await setup();
  const outage = {
    machine_id: slot.machine_id,
    start: job.start,
    end: slot.start,
    reason: "Ремонт",
  };
  const check = (i: Inputs) => moveError(i, result.jobs, job, slot, asOf);
  expect(check({ ...inputs, outages: [outage] })).toBe("");
  expect(
    check({ ...inputs, outages: [{ ...outage, end: slot.end }] }),
  ).toContain("простой");
  expect(
    check({
      ...inputs,
      machines: inputs.machines.map((m) => ({ ...m, scanner: false })),
    }),
  ).toContain("сканер");
});
test("Начатая партия, переход через границу смены и превышение лимита", async () => {
  const { inputs, job, result, slot, asOf } = await setup();
  expect(moveError(inputs, result.jobs, job, slot, job.end)).toContain(
    "начатое",
  );
  expect(
    moveError(inputs, result.jobs, job, destination(job, "Ст1", 390), asOf),
  ).toContain("одну смену");
  expect(
    moveError(
      { ...inputs, settings: { ...inputs.settings, useful_min: 60 } },
      result.jobs,
      job,
      slot,
      asOf,
    ),
  ).toContain("полезное");
});
test("Расчёт должен подтвердить партию и не усугубить блокирующие конфликты", async () => {
  const { job, result, slot } = await setup();
  const next: Result = { ...result, jobs: [{ ...job, ...slot, locked: true }] };
  expect(previewError(result, result, slot)).toContain("не подтвердил");
  expect(previewError(result, next, slot)).toBe("");
  const conflict = result.conflicts[0];
  expect(
    previewError(
      result,
      {
        ...next,
        conflicts: [{ ...conflict, missing: (conflict.missing ?? 0) + 1 }],
      },
      slot,
    ),
  ).toBe(conflict.message);
});

test("Окна исключают простои и слишком короткие промежутки, учитывают сканер и границу смен", async () => {
  const { inputs, job, result, asOf } = await setup();
  const windows = moveWindows(inputs, result.jobs, job, asOf);
  expect([...windows.keys()].sort()).toEqual(["Ст1", "Ст4"]);
  const at = (time: string) => "2026-12-10T" + time + ":00+03:00";
  expect(windows.get("Ст1")?.map((w) => w.start)).toEqual([
    "2026-12-10T12:26:10+03:00",
    at("16:00"),
  ]);
  const outages = [
    {
      machine_id: "Ст1",
      start: at("13:00"),
      end: at("19:00"),
      reason: "Ремонт",
    },
  ];
  const free = moveWindows({ ...inputs, outages }, result.jobs, job, asOf);
  expect(free.get("Ст1")?.map((w) => w.start)).toEqual([at("19:00")]);
  const machines = inputs.machines.map((m) => ({ ...m, scanner: false }));
  expect(
    moveWindows({ ...inputs, machines }, result.jobs, job, asOf).size,
  ).toBe(0);
});

test("Обе границы узкого окна доступны без округления длительности", async () => {
  const { job } = await setup();
  const start = "2026-12-10T12:26:10+03:00",
    end = "2026-12-10T14:00:11+03:00";
  const delta = (Date.parse(start) - Date.parse(job.start)) / 60000;
  const snap = (minutes: number) =>
    snapDestination(job, "Ст1", delta + minutes, 1, [{ start, end }]);
  expect(snap(-20).slot.start).toBe(start);
  expect(snap(3).slot.end).toBe(end);
  expect(snap(30).edge).toBe("end");
  const duration = Date.parse(job.end) - Date.parse(job.start);
  expect(Date.parse(snap(3).slot.end) - Date.parse(snap(3).slot.start)).toBe(
    duration,
  );
});
test("Выбор ближайшего окна, сетка в середине и точная привязка перед простоем", async () => {
  const { job, inputs, result, asOf } = await setup();
  const start = "2026-12-10T15:22:13+03:00",
    end = "2026-12-10T16:30:00+03:00";
  const data = {
    ...inputs,
    outages: [{ machine_id: "Ст1", start, end, reason: "Ремонт" }],
  };
  const windows = moveWindows(data, result.jobs, job, asOf).get("Ст1")!;
  const snap = (time: string) =>
    snapDestination(
      job,
      "Ст1",
      (Date.parse("2026-12-10T" + time + ":00+03:00") - Date.parse(job.start)) /
        60000,
      1,
      windows,
    );
  expect(snap("14:30").slot.end).toBe(start);
  expect(snap("15:45").slot.start).toBe(end);
  expect(snap("17:37").slot.start).toBe("2026-12-10T17:35:00+03:00");
  expect(moveError(data, result.jobs, job, snap("14:30").slot, asOf)).toBe("");
});

test("Перенос на другую дату учитывает занятость обеих смен и срок отгрузки", async () => {
  const { job, inputs, asOf } = await setup();
  const day = "2026-12-11";
  const at = (t: string) => day + "T" + t + "+03:00";
  const data = {
    ...inputs,
    orders: inputs.orders.map((o) => ({ ...o, ship_date: day })),
  };
  const other = {
    ...job,
    job_id: "other",
    machine_id: "Ст1",
    start: at("08:00:00"),
    end: at("10:10:17"),
  };
  const jobs = [job, other];
  const windows = moveWindows(data, jobs, job, asOf, day).get("Ст1")!;
  const slot = calendarDestination(job, "Ст1", day, windows);
  expect(slot.start).toBe(other.end);
  expect(moveError(data, jobs, job, slot, asOf)).toBe("");
  expect(moveError(inputs, jobs, job, slot, asOf)).toContain("отгрузки");
  const full = {
    ...data,
    outages: [
      {
        machine_id: "Ст1",
        start: other.end,
        end: at("16:00:00"),
        reason: "Наладка",
      },
    ],
  };
  const later = moveWindows(full, jobs, job, asOf, day).get("Ст1")!;
  expect(calendarDestination(job, "Ст1", day, later).start).toBe(
    at("16:00:00"),
  );
  expect(
    moveWindows(
      {
        ...full,
        outages: [{ ...full.outages[0], end: "2026-12-12T00:00:00+03:00" }],
      },
      jobs,
      job,
      asOf,
      day,
    ).size,
  ).toBe(1);
  expect(
    moveWindows(
      {
        ...full,
        outages: [{ ...full.outages[0], end: "2026-12-12T00:00:00+03:00" }],
      },
      jobs,
      job,
      asOf,
      day,
    ).has("Ст1"),
  ).toBe(false);
});

test("Сдвиг между днями сохраняет разницу дат и исходные станки, проверяет горизонт", async () => {
  const { inputs, result, asOf } = await setup();
  const group = [
    result.jobs.find((j) => j.order_id === "ORD-110")!,
    result.jobs.find(
      (j) => j.order_id === "ORD-115" && j.start.startsWith("2026-12-11"),
    )!,
  ];
  const dates = ["2026-12-10", "2026-12-11", "2026-12-12"];
  const context = groupContext(inputs, result.jobs, group, asOf, dates);
  const windows = context.windows(dates[1]).get("Ст1")!;
  expect(windows.length).toBeGreaterThan(0);
  const slots = groupSlots(
    group,
    calendarDestination(group[0], "Ст1", dates[1], windows),
  );
  expect(slots[1].machine_id).toBe(group[1].machine_id);
  expect(slots[1].start).toBe("2026-12-12T08:00:00+03:00");
  expect(context.check(slots)).toBe("");
  expect(context.windows(dates[2]).size).toBe(0);
  expect(
    context.check(
      groupSlots(group, calendarDestination(group[0], "Ст1", dates[2], [])),
    ),
  ).toContain("границы");
});
test("При сведении на один станок учитываются взаимные пересечения и суммарный лимит смены", async () => {
  const { inputs, result, asOf } = await setup();
  const a = result.jobs.find((j) => j.order_id === "ORD-108")!;
  const b = result.jobs.find((j) => j.order_id === "ORD-110")!;
  const anchor = destination(a, "Ст5", 0);
  const days = ["2026-12-10"];
  const overlap = [a, { ...b, start: a.start, end: a.end, machine_id: "Ст4" }];
  expect(
    groupContext(inputs, result.jobs, overlap, asOf, days).check(
      groupSlots(overlap, anchor),
    ),
  ).toContain("Пересечение");
  const group = [a, b];
  const limited = groupContext(
    { ...inputs, settings: { ...inputs.settings, useful_min: 150 } },
    result.jobs,
    group,
    asOf,
    days,
  );
  expect(limited.check(groupSlots(group, anchor))).toContain("полезное");
  expect(
    previewError(
      result,
      { ...result, jobs: [{ ...a, ...anchor, locked: true }] },
      groupSlots(group, anchor),
    ),
  ).toContain("не подтвердил");
});
