import { expect, test } from "vitest";
import { machineLoad } from "./machineLoad";
const day = "2026-12-10";
const at = (t: string) => day + "T" + t + ":00+03:00";
const machine_id = "M";
const stop = {
  machine_id,
  start: at("15:00"),
  end: at("17:00"),
  reason: "Ремонт",
};
const inputs = { outages: [stop], locks: [] };
test("Переход между сменами и пересечения не удваивают часы", () => {
  const job = {
    machine_id,
    start: at("07:00"),
    end: at("16:30"),
    order_id: "o",
    job_id: "j",
    operation: "production" as const,
    shift: "1",
    area: "a",
    locked: false,
    qty: 5,
  };
  const r = machineLoad(day, machine_id, inputs, {
    jobs: [job, { ...job, job_id: "k", start: at("14:00") }],
  });
  expect(r.work).toBe(8.5 * 3600000);
  expect(r.shifts.map((s) => s.free)).toEqual([0, 7 * 3600000]);
  expect(r.shifts.map((s) => s.overlap)).toEqual([3600000, 1800000]);
});
test("Чужие станки и другие даты не влияют на загрузку", () => {
  for (const r of [
    machineLoad(day, "other", inputs),
    machineLoad("2026-12-11", machine_id, inputs),
  ]) {
    expect(r.ratio).toBe(0);
    expect(r.stops).toHaveLength(0);
    expect(r.shifts.every((s) => s.free === 8 * 3600000)).toBe(true);
  }
});
