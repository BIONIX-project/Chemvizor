import { it, expect } from "vitest";
import { mergeChanges, edited, type Inputs } from "./api";
import { simulate } from "./mock";
it("Повторная правка заменяет предыдущую и не меняет базу", () => {
  const changes = mergeChanges(
    [{ op: "put_stock", value: { sku: "s", finished_pcs: 0, film_kg: null } }],
    [{ op: "put_stock", value: { sku: "s", finished_pcs: 4, film_kg: 0 } }],
  );
  const base: Inputs = {
    stocks: [],
    orders: [],
    machines: [],
    teams: [],
    skus: [],
    absences: [],
    supplies: [],
    locks: [],
    outages: [],
    settings: { useful_min: 390, hire_limit: 20 },
  };
  expect(changes).toHaveLength(1);
  expect(edited(base, changes).stocks[0].film_kg).toBe(0);
  expect(base.stocks).toEqual([]);
});
it("Тестовый транспорт делит маркированный заказ между Ст2 и Ст7", () => {
  const inputs: Inputs = {
    locks: [],
    supplies: [],
    absences: [],
    machines: ["Ст2", "Ст3", "Ст7"].map((machine_id) => ({
      machine_id,
      area: "pe",
      scanner: machine_id !== "Ст3",
    })),
    orders: [
      {
        sku: "s",
        order_id: "a",
        ship_date: "2026-12-10",
        qty: 600,
        cancelled: false,
        comment: "",
        priority: "network",
        customer: "Сеть",
        truck_confirmed: null,
      },
    ],
    stocks: [{ sku: "s", finished_pcs: 0, film_kg: 0 }],
    skus: [
      {
        sku: "s",
        primary: "Ст2",
        area: "pe",
        name: "Порошок",
        crew_size: 2,
        crew_rule: "1 м + 1 ж",
        alternatives: ["Ст3", "Ст7"],
        requires_scan: true,
        film_g: 0,
        rate_per_min: 1,
        pcs_per_pallet: 10,
      },
    ],
    teams: [],
    settings: { useful_min: 390, hire_limit: 20 },
    outages: [],
  };
  const result = simulate(inputs, {
    dataset_id: "d",
    base_version: 0,
    days: 1,
    start_date: "2026-12-10",
    changes: [],
    as_of: "2026-12-10T07:00:00+03:00",
  });
  expect(result.jobs.map((j) => j.machine_id)).toEqual(["Ст2", "Ст7"]);
});
