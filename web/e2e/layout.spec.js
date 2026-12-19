import { expect, test } from "@playwright/test";

test("Свёрнутые фильтры показывают условия, сброс возвращает заказы", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/orders");
  const toggle = page.getByRole("button", { name: /^Фильтры/ });
  const rows = page.locator("tbody tr");
  await rows.first().waitFor();
  const count = await rows.count();
  await toggle.click();
  await page.getByLabel("Статус", { exact: true }).selectOption("Нехватка");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toContainText("1");
  await expect(page.locator(".filterState")).toContainText("Нехватка");
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText("ORD-110");
  await page.getByRole("button", { name: "Сбросить фильтры" }).click();
  await expect(rows).toHaveCount(count);
  await page.getByRole("button", { name: "Новый заказ" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("Плотность меняет отступы без изменения кегля и сохраняется", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  const button = (name) =>
    page.getByRole("button", { name, exact: true }).first();
  for (const [label, row, control] of [
    ["Плотные", 32, 32],
    ["Свободные", 48, 44],
    ["Обычные", 40, 38],
  ]) {
    await page.goto("/settings");
    await button(label).click();
    await button("Применить").click();
    await page.goto("/materials");
    const cell = page.locator("tbody td").first();
    await expect(cell).toHaveCSS("font-size", "14px");
    await expect(cell).toHaveCSS("height", row + "px");
    await expect(page.getByLabel("Поиск материалов")).toHaveCSS(
      "height",
      control + "px",
    );
    await button("План производства").click();
    await expect(page.getByLabel("Дата смены")).toHaveCSS(
      "height",
      control + "px",
    );
    await expect(page.locator(".jobCaption").first()).toBeVisible();
    expect(
      await page.locator(".jobCaption").evaluateAll((items) =>
        items.every((item) => {
          const bounds = item.closest(".bars").getBoundingClientRect();
          const rect = item.getBoundingClientRect();
          return rect.top >= bounds.top && rect.bottom <= bounds.bottom;
        }),
      ),
    ).toBe(true);
  }
});

test("Короткая партия, свободные станки и добавление в план", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/schedule");
  const short = page.locator('.batch[aria-label^="ORD-105"]');
  const label = short.locator(".jobCaption");
  await expect(label).toHaveText("ORD-105");
  await expect(short.locator("svg.leader")).toHaveCount(0);
  await expect(page.locator(".toolbar")).toHaveCSS("height", "54px");
  await label.click();
  await expect(page.locator(".orderInspector .pager")).toContainText("ORD-105");
  await label.click();
  const free = page.locator(".freeHeading");
  const tracks = page.locator(".track");
  const count = await tracks.count();
  await free.click();
  await expect(free).toHaveAttribute("aria-expanded", "true");
  expect(await tracks.count()).toBeGreaterThan(count);
  await free.click();
  await expect(tracks).toHaveCount(count);
  for (const width of [1366, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const add = page.locator(".quickMenu summary");
    await add.click();
    await page.keyboard.press("Escape");
    await expect(page.locator(".quickMenu")).not.toHaveAttribute("open", "");
    await add.click();
    await page.getByRole("button", { name: "Простой", exact: true }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
});

test("Состав смен, наём и переброски открываются по отдельности", async ({
  page,
}) => {
  await page.goto("/staff");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await expect(page.getByLabel("Дата смены")).toBeVisible();
  await click("Наём");
  await expect(page.getByLabel("Дата смены")).toHaveCount(0);
  await expect(page.locator("thead")).toContainText("Состав");
  await click("Переброски");
  await expect(
    page.getByText("В плане нет перебросок между участками"),
  ).toBeVisible();
  await click("Смены");
  await expect(page.locator("table")).toHaveCount(1);
  await expect(page.getByLabel("Дата смены")).toBeVisible();
  await click("Материалы");
  await expect(page.locator("thead")).not.toContainText("Тара и таблетки");
  await page.getByLabel("Поиск материалов").fill("Нет такого SKU");
  await expect(page.locator(".empty")).toContainText("не найдены");
});
test("Ведомость, разбор и сохранение выбора при сворачивании", async ({
  page,
}) => {
  await page.goto("/orders");
  const panel = page.locator(".orderInspector");
  await expect(panel).toHaveCount(1);
  await expect(panel).toContainText("376");
  await page
    .locator("tr")
    .filter({ hasText: "ORD-105" })
    .locator(".orderName")
    .click();
  await expect(panel).toContainText("08:11:46");
  const toggle = page.getByRole("button", { name: "Панель заказа" });
  await toggle.click();
  await expect(panel).toHaveCount(0);
  await toggle.click();
  await expect(panel).toContainText("ORD-105");
  await panel.getByRole("button", { name: "Следующий заказ" }).click();
  await expect(panel).toContainText("ORD-106");
  await page.setViewportSize({ width: 390, height: 850 });
  await page.locator(".orderName").first().click();
  await expect(page.getByRole("dialog")).toContainText("ORD-101");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
test("Фильтр не обрезает единственный заказ, разделитель изменяет и запоминает ширину", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1920, height: 940 });
  await page.goto("/orders");
  await page.locator(".orderTab").last().click();
  const table = page.locator('[data-table="Позиция"]');
  await expect(table.locator("tbody tr")).toHaveCount(1);
  const visible = () =>
    table.evaluate(
      (el) => el.clientHeight >= el.querySelector("table").offsetHeight,
    );
  await expect.poll(visible).toBe(true);
  const grip = page.getByRole("separator", { name: "Ширина панели заказа" });
  const width = async () => Number(await grip.getAttribute("aria-valuenow"));
  const initial = await width();
  const box = await grip.boundingBox();
  await page.mouse.move(box.x + 9, box.y + 55);
  await page.mouse.down();
  await page.mouse.move(box.x - 91, box.y + 55, { steps: 5 });
  await page.mouse.up();
  await expect.poll(width).toBe(initial + 100);
  await expect.poll(visible).toBe(true);
  await grip.press("ArrowRight");
  await expect.poll(width).toBe(initial + 88);
  await page.reload();
  await expect.poll(width).toBe(initial + 88);
  await grip.dblclick();
  await expect.poll(width).toBe(initial);
});
test("План: панель партии, ширина, смена заказа и обзор дат", async ({
  page,
}) => {
  await page.goto("/schedule");
  const pane = page.locator(".orderInspector");
  await expect(pane).toHaveCount(0);
  await page
    .locator(".batch.late")
    .filter({ hasText: "ORD-115" })
    .first()
    .click();
  await expect(pane.locator("[aria-current=true]")).toContainText("2 смена");
  await expect(pane.locator(".assignment")).toHaveCount(3);
  const related = page.locator('.batch[data-related="true"]');
  await expect(related).toHaveCount(await page.locator('.batch[aria-label^="ORD-115"]').count());
  await expect(related.first()).toHaveAttribute("aria-label", /^ORD-115/);
  await expect(page.locator('.batch[aria-label^="ORD-110"]')).toHaveCSS("opacity", "0.68");
  const grip = page.getByRole("separator", { name: "Ширина панели заказа" });
  const before = await grip.getAttribute("aria-valuenow");
  await grip.press("ArrowLeft");
  await expect(grip).toHaveAttribute(
    "aria-valuenow",
    String(Number(before) + 12),
  );
  await page.locator('.batch[aria-label^="ORD-110"]').click();
  await expect(pane).toContainText("Не хватает плёнки");
  await expect(pane).toContainText("376");
  await page.getByRole("button", { name: "По датам", exact: true }).click();
  await expect(pane).toHaveCount(0);
  await page.locator(".slot button.job").first().click();
  await expect(pane).toBeVisible();
  await pane.getByRole("button", { name: "Закрыть", exact: true }).click();
  await expect(pane).toHaveCount(0);
  await expect(page.locator(".slot [data-related]")).toHaveCount(0);
  await expect(page).toHaveURL(/schedule$/);
});
test("План: станок, разбор партии, возврат, другая дата и свободный станок", async ({
  page,
}) => {
  await page.goto("/schedule");
  const pane = page.locator(".machineInspector");
  await page
    .locator(".track>button")
    .filter({ hasText: "Ст1" })
    .first()
    .click();
  await expect(pane.locator(".machineJob")).toHaveCount(4);
  await expect(pane).toContainText("27,7");
  await expect(page.locator('.batch[data-related="true"]')).toHaveCount(4);
  const grip = page.getByRole("separator");
  await grip.press("ArrowLeft");
  const width = await grip.getAttribute("aria-valuenow");
  await pane.locator(".machineJob").first().click();
  await expect(page.locator(".orderInspector .pager")).toContainText("ORD-103");
  await expect(page.locator('.batch[data-related="true"]')).toHaveCount(1);
  await page.getByRole("button", { name: "К станку" }).click();
  await expect(page.locator('.batch[data-related="true"]')).toHaveCount(4);
  await expect(grip).toHaveAttribute("aria-valuenow", width);
  await page.getByLabel("Дата смены").selectOption("1");
  await expect(pane).toContainText("11 декабря");
  await expect(pane.locator(".machineJob")).toHaveCount(0);
  await page.getByRole("button", { name: "По датам" }).click();
  await page.locator(".machine.link").first().click();
  await expect(pane).toContainText("11 декабря");
});

test("Переход из карточки к другой смене и дате заказа", async ({ page }) => {
  await page.goto("/schedule");
  await page.locator('.batch.late[aria-label^="ORD-115"]').first().click();
  const jobs = page.locator(".assignment");
  const target = page.locator('.batch[aria-expanded=true]');
  await jobs.first().click();
  await expect(target).toHaveAttribute("aria-label", /ORD-115 .*80 шт.*13:50/);
  await jobs.last().click();
  await expect(page.getByLabel("Дата смены")).toHaveValue("1");
  await expect(target).toHaveAttribute("aria-label", /ORD-115 .*580 шт/);
  await expect(target).toBeInViewport();
  await expect(jobs.last()).toHaveAttribute("aria-current", "true");
  await jobs.nth(1).click();
  await expect(page.getByLabel("Дата смены")).toHaveValue("0");
  await expect(target).toHaveAttribute("aria-label", /ORD-115 .*780 шт/);
});
