import { test, expect } from "@playwright/test";

test("Практика – проверка ввода, повторный расчёт и выход", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Открыть навигацию" }).click();
  await page.locator(".trainingMenu").click();
  const click = (name) =>
    page.getByRole("dialog").getByRole("button", { name, exact: true }).click();
  await click("Практический тренажёр");
  await click("Новый заказ");
  const pane = page.locator(".practice");
  await pane.getByLabel("Номер заказа").fill("TR-01");
  await pane.getByLabel("Товар").selectOption("DEMO");
  const qty = pane.getByLabel("Количество");
  await qty.fill("0");
  await click("Создать учебный заказ");
  await expect(qty).toBeFocused();
  for (const n of [600, 720]) {
    await qty.fill(String(n));
    await click("Создать учебный заказ");
    await click("Пересчитать");
    await expect(pane).toContainText(n - 60 + " шт.");
    await expect(pane).toContainText(n === 600 ? "09:30" : "09:50");
    await click("Изменить заказ");
  }
  await page.keyboard.press("Escape");
  await expect(pane).toHaveCount(0);
});
