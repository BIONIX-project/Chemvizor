import read from "read-excel-file/node";
import { test, expect } from "@playwright/test";
test("план, дозаказ, сравнение версий, экспорт, выход", async ({ page }) => {
  page.on("pageerror", console.error);
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await page.goto("/");
  await expect(page.getByText("Загрузка станков")).toBeVisible({
    timeout: 30000,
  });
  await expect(
    page.getByRole("button", { name: "Сохранить", exact: true }),
  ).toBeEnabled();
  await page.screenshot({ path: "test-results/plan.png" });
  await click("Сохранить");
  await page.getByRole("checkbox").check();
  await page
    .getByRole("dialog")
    .getByText("Сохранить", { exact: true })
    .click();
  await click("Заказы");
  const row = page.locator("tr").filter({ hasText: "ORD-109" });
  await expect(row).toContainText("2,268");
  await click("ORD-109");
  await page.getByLabel("Количество, шт.").fill("500");
  await click("Применить");
  await click("Пересчитать");
  await expect(page.getByText("Было", { exact: true })).toBeVisible();
  await click("Персонал");
  await click("Невыход");
  await page.getByLabel("Бригада").selectOption({ index: 1 });
  await page.getByLabel("Мужчин", { exact: true }).fill("2");
  await click("Применить");
  await click("Пересчитать");
  await expect(page.getByText("0 м / 3 ж").first()).toBeVisible();
  const download = page.waitForEvent("download");
  await click("Excel v1");
  expect((await download).suggestedFilename()).toContain("v1.xlsx");
  const sheets = await read(await (await download).path());
  expect(sheets.map((s) => s.sheet)).toEqual([
    "Заказы",
    "Смены",
    "Персонал",
    "Конфликты",
  ]);
  expect(sheets[0].data.find((r) => r[0] === "ORD-109")[4]).toBe(126);
  page.on("dialog", (d) => d.accept());
  await click("Выйти");
  await page.getByLabel("Логин").fill("viewer");
  await click("Войти");
  await expect(page.getByText("Загрузка станков")).toBeVisible();
  await expect(page.getByText("Пересчитать")).toHaveCount(0);
});
test("импорт образца", async ({ page }) => {
  test.skip(!process.env.BIONIX_SAMPLE, "Задайте путь к обезличенному XLSX");
  await page.goto("/imports");
  await page
    .locator("input[type=file]")
    .setInputFiles(process.env.BIONIX_SAMPLE);
  await page.getByText("Загрузить книгу").click();
  await expect(page.getByText("ORD-109", { exact: true })).toBeVisible({
    timeout: 20000,
  });
});

test("масштаб рабочего места и клавиатура", async ({ browser }) => {
  for (const [width, scale] of [
    [1280, 1.25],
    [1920, 1.5],
  ]) {
    const page = await browser.newPage({
      viewport: { width: Math.floor(width / scale), height: 720 },
      deviceScaleFactor: scale,
    });
    await page.goto("http://127.0.0.1:5177/");
    for (const name of [
      "План производства",
      "Заказы",
      "Персонал",
      "Материалы",
      "Импорт данных",
      "История версий",
    ]) {
      await page.getByRole("button", { name, exact: true }).first().click();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name,
      ).toBeTruthy();
    }
    await page
      .getByRole("button", { name: "Заказы", exact: true })
      .first()
      .click();
    const add = page.getByRole("button", { name: "Новый заказ" });
    await add.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(add).toBeFocused();
    await page.close();
  }
});

test("Переход из замечания к заказу и контекст разделов", async ({ page }) => {
  await page.setViewportSize({ width: 785, height: 901 });
  await page.goto("/");
  const issue = page.locator(".issue");
  await expect(issue).toContainText("ORD-110");
  await expect(issue).toContainText("376 шт.");
  await expect(page.locator(".freeHeading")).toBeVisible();
  await issue.click();
  await page.getByRole("button", { name: "ORD-110", exact: true }).click();
  await expect(page).toHaveURL(/orders$/);
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await expect(page.locator("tbody")).toContainText("ORD-110");
  for (const name of ["Персонал", "Материалы"]) {
    await page.getByRole("button", { name, exact: true }).click();
    if (name === "Персонал") await expect(issue).toHaveCount(0);
    else await expect(issue).toContainText("ORD-110");
  }
});
