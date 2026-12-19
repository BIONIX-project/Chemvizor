import { test, expect } from "@playwright/test";

test("Мобильная навигация удерживает и возвращает фокус", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const trigger = page.getByRole("button", {
    name: "Открыть навигацию",
    exact: true,
  });
  const close = page.getByRole("button", { name: "Закрыть меню", exact: true });
  await trigger.click();
  await expect(close).toBeFocused();
  await close.press("Shift+Tab");
  await expect(
    page.getByRole("button", { name: "Выйти", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await close.click();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.locator('[data-nav="orders"]').click();
  await expect(page.locator("main")).toBeFocused();
  await expect(
    page.getByRole("heading", { name: "Заказы", exact: true }),
  ).toBeVisible();
});

test("Мобильные настройки не перекрывают фокус при масштабе 120%", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/settings");
  await page.getByRole("button", { name: "120%", exact: true }).click();
  await page.getByRole("button", { name: "Мягкая", exact: true }).focus();
  for (let step = 0; step < 12; step++) await page.keyboard.press("Tab");
  const checkbox = page.getByRole("checkbox", {
    name: "Штриховка второй смены",
    exact: true,
  });
  await expect(checkbox).toBeFocused();
  expect(
    await checkbox.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return (
        document.elementFromPoint(
          rect.x + rect.width / 2,
          rect.y + rect.height / 2,
        ) === el
      );
    }),
  ).toBe(true);
  await page.keyboard.press("Space");
  await expect(checkbox).toBeChecked();
});

test("Короткая партия доступна на телефоне через список заданий станка", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/");
  await page
    .locator(".track > button")
    .filter({ hasText: "Ст1" })
    .first()
    .click();
  const order = page.locator(".machineJob").filter({ hasText: "ORD-109" });
  await expect(order).toBeVisible();
  const box = await order.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.width).toBeGreaterThanOrEqual(44);
  await order.click();
  await expect(page.locator(".orderInspector .pager")).toContainText("ORD-109");
  await page.getByRole("button", { name: "Открыть в заказах" }).click();
  await expect(
    page.getByRole("heading", { name: "Заказы", exact: true }),
  ).toBeVisible();
  const facts = page
    .locator("tr")
    .filter({ hasText: "ORD-109" })
    .locator(".mobileOrderFacts");
  await expect(facts).toContainText("Отгрузка:");
  await expect(facts).toContainText("Заказано:");
  await expect(facts).toContainText("Не размещено:");
  expect(
    await facts.evaluate(
      (el) => el.getBoundingClientRect().right <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "ORD-109", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByLabel("Количество, шт.")).toBeVisible();
});

test("Номер и позиция заказа помещаются на узком экране при 120%", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/settings");
  await page.getByRole("button", { name: "120%", exact: true }).click();
  await page.getByRole("button", { name: "Применить", exact: true }).click();
  await page.goto("/orders");
  const table = page.locator('[data-table="Позиция"]');
  await table.locator("tbody tr").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  expect(
    await table.evaluate((el) =>
      [...el.querySelectorAll("tbody td:nth-child(2)")].every(
        (cell) =>
          cell.getBoundingClientRect().right <=
            el.getBoundingClientRect().right + 1 &&
          cell.scrollWidth <= cell.clientWidth + 1,
      ),
    ),
  ).toBe(true);
});
