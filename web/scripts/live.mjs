import { checkAccount } from "./account-live.mjs";
import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";
const vite = await createServer({
  server: {
    host: "127.0.0.1",
    port: 5186,
    strictPort: true,
    proxy: { "/api": "http://127.0.0.1:8186" },
  },
});
await vite.listen();
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage();
  page.setDefaultTimeout(9000);
  page.on("pageerror", (e) => console.error(e.message));
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  try {
    await page.goto(process.env.APP_ORIGIN + "/schedule");
    await page.getByLabel("Логин").fill("planner");
    await page
      .getByLabel("Пароль", { exact: true })
      .fill(process.env.TEST_PASSWORD);
    await click("Войти");
    await click("Практический тренажёр");
    const writes = [];
    const record = request => {
      if (request.method() === "POST" && !request.url().includes("/auth/"))
        writes.push(new URL(request.url()).pathname);
    };
    page.on("request", record);
    await click("Новый заказ");
    const practice = page.locator(".practice");
    await practice.getByLabel("Номер заказа").fill("TR-01");
    await practice.getByLabel("Товар").selectOption("DEMO");
    await practice.getByLabel("Количество").fill("600");
    await click("Создать учебный заказ");
    await click("Пересчитать");
    await expect(practice).toContainText("08:00–09:30");
    await expect(practice).toContainText("540 шт.");
    await click("Закончить практику");
    page.off("request", record);
    expect(writes).toEqual(["/api/v1/training/calculate"]);
    await page.locator(".trainingMenu").click();
    await click("Начать обучение");
    await expect(page.locator(".guideRing")).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator('[data-nav="orders"][data-guided]')).toHaveCount(1);
    await click("Пропустить обучение");
    if (process.env.INVOICE_SAMPLE) {
      await click("Справочники");
      await expect(
        page.getByRole("button", { name: "Товары и нормы" }),
      ).toBeVisible();
      await click("Импорт данных");
      await page
        .locator("[type=file]")
        .setInputFiles(process.env.INVOICE_SAMPLE);
      await page.getByText(/Разобрать заказы/).click();
      await expect(page.getByText("Черновик сохранён")).toBeVisible();
      await page.reload();
      await page.locator(".reviewGrid select").first().selectOption("SKU-001");
      await expect(page.getByText("Черновик сохранён")).toBeVisible();
      await click("Построить план");
      await expect(page).toHaveURL(/schedule$/);
      await click("Импорт данных");
      page.once("dialog", (d) => d.accept());
      await click("Очистить");
      console.log("INTAKE PASS");
    }
    if (process.env.MONTHLY_SAMPLE) {
      await page
        .locator("[type=file]")
        .setInputFiles(process.env.MONTHLY_SAMPLE);
      await click("Загрузить книгу");
      await expect(
        page.getByText("Помесячный план", { exact: true }),
      ).toBeVisible();
      for (const [month, qty] of [
        [1, 982442],
        [2, 1129844],
        [3, 1221832],
      ]) {
        await page.getByLabel("Месяц плана").selectOption(String(month));
        await expect
          .poll(async () =>
            (await page.locator(".monthlyView strong").innerText()).replace(
              /\s/g,
              "",
            ),
          )
          .toContain(String(qty));
      }
      console.log("MONTHLY PASS");
    }
    await page
      .locator("[type=file]")
      .setInputFiles(process.env.BIONIX_SAMPLE || "../BIONIX-demo.xlsx");
    await click("Загрузить книгу");
    if (process.env.MONTHLY_SAMPLE) {
      await expect(page).toHaveURL(/orders$/);
      await click("Импорт данных");
      await page
        .getByRole("button", { name: "В заказ", exact: true })
        .first()
        .click();
      await expect(page.getByLabel("Позиция", { exact: true })).toHaveValue("");
      await expect(page.locator('[name="customer"]')).not.toHaveValue("");
      await expect(page.locator('[name="qty"]')).not.toHaveValue("");
      await expect(page.locator('[name="date"]')).toHaveValue("");
      await page.keyboard.press("Escape");
      console.log("DRAFT PASS");
    }
    await click("План производства");
    await expect(page.getByText("Демо-режим")).toHaveCount(0);
    const preview = page.waitForResponse((r) =>
      r.url().endsWith("/plans/preview"),
    );
    await click("Пересчитать");
    const { result } = await (await preview).json();
    console.log(result.status, result.jobs.length, result.conflicts.length);
    await expect(page.locator(".batch").first()).toBeVisible();
    const tools = page.locator(".planTools");
    await tools.getByText(/Центр проблем/).click();
    const panel = page.locator(".planPanel");
    await expect(panel.locator("article")).toHaveCount(result.conflicts.length);
    await panel.getByLabel("Приоритет").selectOption("blocking");
    await expect(panel.locator("article")).toHaveCount(result.conflicts.filter(c=>c.severity==="blocking").length);
    await panel.getByText("Закрыть").click();
    await tools.getByText("Помощник").click();
    await panel.getByText("Создать заказ").click();
    const editor=page.locator("form.editor");
    await editor.locator("[name=id]").fill("GUIDE-01");
    await editor.getByText("Далее",{exact:true}).click();
    await expect(editor.locator("[name=customer]")).toBeFocused();
    await editor.getByText("Отмена").click();
    await tools.getByText("Что будет, если…").click();
    await panel.getByLabel("Заказ").selectOption({index:1});
    await panel.getByText("Изменить объём заказа").click();
    const quantity=editor.locator("[name=qty]");
    const original=Number(await quantity.inputValue());
    await quantity.fill(String(original+20));
    await expect(editor.getByText("Применить",{exact:true})).toHaveCount(0);
    const simulation=page.waitForResponse(r=>r.url().endsWith("/plans/preview"));
    await editor.getByText("Сравнить с планом").click();
    expect((await simulation).request().postDataJSON().changes.some(c=>c.op==="put_order" && c.value.qty===original+20)).toBe(true);
    const comparisonDialog=page.getByRole("dialog",{name:"Что изменится?"});
    await comparisonDialog.getByText("Отмена").click();
    await editor.getByText("Отмена").click();
    await tools.getByText("Что будет, если…").click();
    await panel.getByLabel("Заказ").selectOption({index:1});
    await panel.getByText("Изменить объём заказа").click();
    await expect(quantity).toHaveValue(String(original));
    await editor.getByText("Отмена").click();
    console.log("PLAN TOOLS PASS");
    await click("Что изменится?");
    await expect(
      page.getByRole("dialog").getByText("Минимальный наём"),
    ).toBeVisible();
    await click("Выбрать · Соблюдение сроков");
    console.log("IMPACT PASS");
    const pinned = page.locator('.batch[aria-label*="Закреплено"]');
    await page.locator(".batch").first().click({ button: "right" });
    await page.getByRole("menuitem").click();
    await expect(pinned).toHaveCount(1);
    await page.keyboard.press("Control+z");
    await expect(pinned).toHaveCount(0);
    await page.keyboard.press("Control+y");
    await expect(pinned).toHaveCount(1);
    await click("Сохранить");
    if (result.status === "partial")
      await page.getByRole("dialog").getByRole("checkbox").check();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Сохранить" })
      .click();
    await expect(page.getByText("Excel v1")).toBeVisible();
    await page.reload();
    await expect(pinned).toHaveCount(1);
    await expect(page.locator(".batch").first()).toBeVisible();
    const download = page.waitForEvent("download");
    await click("Excel v1");
    expect(await (await download).failure()).toBeNull();
    if(process.env.CHECK_ACCOUNT) await checkAccount(browser,page);
    const input = (name) =>
      page.locator('[role="dialog"] input[name="' + name + '"]');
    const impact = async () => {
      await page
        .getByRole("dialog")
        .getByRole("button", { name: "Что изменится?" })
        .click();
      const modal = page.getByRole("dialog", { name: "Что изменится?" });
      await expect(modal.getByText("Максимальная выработка")).toBeVisible();
      await modal.getByRole("button", { name: "Отмена" }).click();
      await expect(modal).toHaveCount(0);
    };
    const apply = async () => {
      const response = page.waitForResponse((r) =>
        r.url().endsWith("/plans/preview"),
      );
      await click("Применить и пересчитать");
      const data = await (await response).json();
      expect(data.error).toBeUndefined();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      return data.result;
    };
    await click("Заказы");
    page.on("dialog", (d) => d.accept());
    await click("ORD-109");
    await page.getByRole("dialog").getByRole("checkbox").check();
    await apply();
    const rushStart = performance.now();
    await click("Новый заказ");
    await input("id").fill("RUSH-109");
    await input("customer").fill("Клиент");
    await page.getByLabel("Позиция", { exact: true }).selectOption("SKU-009");
    await input("qty").fill("462");
    await input("date").fill("2026-12-12");
    await impact();
    const rush = await apply();
    expect(rush.needs.find((n) => n.order_id === "RUSH-109")).toMatchObject({
      produce_pcs: 126,
      film_kg: 2.268,
      film_left_kg: 274.732,
      scheduled_pcs: 126,
    });
    expect(
      rush.jobs.some(
        (j) => j.order_id === "RUSH-109" && j.machine_id === "Ст1",
      ),
    ).toBeTruthy();
    await expect(
      page.getByRole("button", { name: "RUSH-109", exact: true }),
    ).toBeVisible();
    console.log("S1 PASS ms", Math.round(performance.now()-rushStart));
    const largeStart = performance.now();
    await click("ORD-113");
    await input("qty").fill("16000");
    const large = await apply();
    const lines = large.jobs
      .filter((j) => j.order_id === "ORD-113")
      .map((j) => j.machine_id);
    expect([...new Set(lines)].sort()).toEqual(["Ст2", "Ст7"]);
    const split = large.jobs.filter(j=>j.order_id==="ORD-113");
    expect(split.reduce((n,j)=>n+j.qty,0)).toBe(15232);
    console.log("S2 PASS ms", Math.round(performance.now()-largeStart));
    await click("Сохранить");
    const secondDialog = page.getByRole("dialog");
    if (await secondDialog.getByRole("checkbox").count())
      await secondDialog.getByRole("checkbox").check();
    await secondDialog.getByRole("button", { name: "Сохранить" }).click();
    await expect(page.getByText("Excel v2")).toBeVisible();
    await click("RUSH-109");
    await page.getByText("Снижение скорости для этой партии").click();
    await input("speedLimit").fill("6");
    const slower = await apply();
    expect(
      slower.needs.find((n) => n.order_id === "RUSH-109").runtime_min,
    ).toBe(21);
    console.log("SPEED PASS");
    await click("Материалы");
    await click("Добавить тару или таблетки");
    await page.getByLabel("Позиция", { exact: true }).selectOption("SKU-009");
    await input("available").fill("20");
    const limited = await apply();
    expect(
      limited.needs.find((n) => n.order_id === "RUSH-109").scheduled_pcs,
    ).toBe(20);
    await expect(
      page.locator("tbody tr").filter({ hasText: "SKU-009" }).first(),
    ).toContainText("20 шт.");
    console.log("MATERIAL PASS");
    await click("План производства");
    await page.getByLabel("Добавить в план").click();
    await click("Простой");
    await page.locator('[name="machine"]').selectOption("Ст2");
    await page.getByText("Остановить ещё станки на это время").click();
    await page.locator('[name="also"][value="Ст7"]').check();
    await input("reason").fill("Техническое обслуживание");
    await input("end").fill("2026-12-10T13:00");
    await impact();
    const stopped = await apply();
    expect(
      stopped.jobs.some(
        (j) =>
          ["Ст2", "Ст7"].includes(j.machine_id) &&
          j.start.slice(0, 16) < "2026-12-10T13:00",
      ),
    ).toBeFalsy();
    expect(stopped.jobs.some((j) => j.machine_id === "Ст2")).toBeTruthy();
    console.log("OUTAGE PASS");
    await page.reload();
    await expect(page.getByText("Excel v2")).toBeVisible();
    await click("Параметры");
    await input("date").fill("2026-12-09");
    await input("asof").fill("2026-12-09T07:30");
    await apply();
    await click("Материалы");
    const component = async (kind) => {
      await click("Добавить тару или таблетки");
      await page.getByLabel("Позиция", { exact: true }).selectOption("SKU-021");
      await page
        .getByRole("dialog")
        .locator("select")
        .nth(1)
        .selectOption(kind);
      await input("available").fill("0");
    };
    await component("box");
    await input("speed").fill("300");
    await input("prepMen").fill("1");
    await input("prepWomen").fill("2");
    await apply();
    await component("tablet");
    await input("per").fill("60");
    await page.locator('[name="press"]').selectOption("SKU-020");
    const prepared = await apply();
    const operations = prepared.jobs.filter((j) => j.order_id === "ORD-102");
    expect(operations.find((j) => j.operation === "press")?.qty).toBe(23040);
    expect(operations.find((j) => j.operation === "prep")?.qty).toBe(384);
    expect(
      operations.find((j) => j.operation === "production")?.start.slice(0, 10),
    ).toBe("2026-12-10");
    console.log("PRESS PREP PASS");
    await click("Параметры");
    await input("asof").fill("2026-12-09T09:00");
    const late = await apply();
    expect(late.conflicts.some((c) => c.code === "PREP_LATE")).toBeTruthy();
    await page.reload();
    await expect(page.getByText("Excel v2")).toBeVisible();
    await click("Параметры");
    await input("asof").fill("2026-12-10T15:45");
    await apply();
    await click("Персонал");
    const absenceStart = performance.now();
    await click("Невыход");
    await page.getByLabel("Бригада").selectOption({ index: 1 });
    await input("m").fill("2");
    await impact();
    const shortage = await apply();
    const row = shortage.staff.find(
      (t) => t.area === "Полиэтилен" && t.shift === "2",
    );
    expect(row.own).toEqual({ men: 0, women: 3 });
    expect(row.hired.men).toBeGreaterThan(0);
    await expect(page.getByText("Нанять 2 м / 0 ж")).toBeVisible();
    await click("Открыть заявку");
    await expect(
      page.locator("tbody").getByText("Полиэтилен").first(),
    ).toBeVisible();
    expect(row.missing).toEqual({men:0,women:0});
    const hire=shortage.hires.find(h=>h.area===row.area && h.start===row.start);
    expect(hire?.hours).toBe(8);
    console.log("S3 PASS ms", Math.round(performance.now()-absenceStart), row.hired);
    await click("Сохранить");
    const dialog = page.getByRole("dialog");
    if (await dialog.getByRole("checkbox").count())
      await dialog.getByRole("checkbox").check();
    await dialog.getByRole("button", { name: "Сохранить" }).click();
    await expect(page.getByText("Excel v3")).toBeVisible();
    await page.reload();
    await click("Заказы");
    await expect(
      page.getByRole("button", { name: "RUSH-109", exact: true }),
    ).toBeVisible();
    await click("Персонал");

    await click("Невыход");
    await page.getByLabel("Бригада").selectOption({ index: 1 });
    await page.getByText("Подрядчик не может прислать всех").click();
    await input("hireMen").fill("0");
    const unavailable = await apply();
    expect(
      unavailable.conflicts.some(
        (c) => c.code === "HIRE_LIMIT" && c.missing === 2,
      ),
    ).toBeTruthy();
    console.log("CONTRACTOR PASS");
    await click("Выйти");
    await expect(page.getByLabel("Логин")).toBeVisible();
    console.log("LIVE PASS");
  } catch (e) {
    if (!process.env.CHECK_ACCOUNT && !process.env.MONTHLY_SAMPLE)
      console.error((await page.locator("body").innerText()).slice(0, 500));
    throw e;
  }
} finally {
  await browser?.close();
  await vite.close();
}
