import { test, expect } from "@playwright/test";
for (const width of [390, 1366])
  test("Инструменты плана " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const tools = page.locator(".planTools"),
      panel = page.locator(".planPanel"),
      editor = page.locator("form.editor");
    await tools.getByText(/Центр проблем/).click();
    await panel.getByLabel("Поиск проблем").fill("no-such-order-9999");
    await expect(panel.locator("article")).toHaveCount(0);
    await panel.getByText("Закрыть").click();
    await tools.getByText("Помощник").click();
    await panel.getByText("Простой станка").click();
    await expect(editor.locator("[data-hint]")).toHaveAttribute(
      "name",
      "machine",
    );
    await editor.getByText("Далее", { exact: true }).click();
    await expect(editor.locator("[data-hint]")).toHaveAttribute(
      "name",
      "start",
    );
    await editor.getByText("Отмена").click();
    await tools.getByText("Что будет, если…").click();
    await panel.getByText("Невыход сотрудников").click();
    await editor.locator("[name=m]").fill("1");
    await editor.getByText("Сравнить с планом").click();
    const impact = page.getByRole("dialog", { name: "Что изменится?" });
    await expect(
      impact.getByText("Учебный вариант", { exact: true }),
    ).toBeVisible();
    await impact.getByText("Отмена").click();
    await editor.getByText("Отмена").click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
