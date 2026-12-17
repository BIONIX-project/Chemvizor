import { test, expect } from "@playwright/test";
test("Защита: три изменения с проверкой результата", async ({ page }) => {
  const btn = (name) => page.getByRole("button", { name, exact: true }).first();
  const click = (name) => btn(name).click();
  const input = (name) =>
    page.locator(
      'dialog input[name="' +
        name +
        '"], [role=dialog] input[name="' +
        name +
        '"]',
    );
  const recalc = async () => {
    await click("Применить");
    await click("Пересчитать");
    await expect(btn("Сохранить")).toBeEnabled();
  };
  const save = async () => {
    await click("Сохранить");
    const dialog = page.getByRole("dialog");
    if (await dialog.getByRole("checkbox").count())
      await dialog.getByRole("checkbox").check();
    await dialog
      .getByRole("button", { name: "Сохранить", exact: true })
      .click();
    await expect(btn("Сохранить")).toBeDisabled();
  };
  const row = (id) =>
    page
      .locator("tbody tr")
      .filter({ has: page.getByRole("button", { name: id, exact: true }) });
  await page.goto("/");
  await click("Заказы");
  await click("ORD-109");
  await page.getByRole("checkbox").check();
  page.on("dialog", (d) => d.accept());
  await recalc();
  await save();
  let start = Date.now();
  await click("Новый заказ");
  await input("id").fill("RUSH-109");
  await input("customer").fill("Клиент_5");
  await page.getByLabel("Позиция", { exact: true }).selectOption("SKU-009");
  await input("qty").fill("462");
  await input("date").fill("2026-12-12");
  await expect(input("finished")).toHaveValue("336");
  await expect(input("film")).toHaveValue("277");
  await recalc();
  const rush = row("RUSH-109");
  for (const [index, value] of [
    [8, "126"],
    [9, "0,5"],
    [10, "10,5"],
    [11, "2,268"],
    [12, "274,732"],
    [13, "0"],
  ])
    await expect(rush.locator("td").nth(index)).toHaveText(value);
  await expect(rush.locator("td").nth(14)).toContainText("Ст1");
  console.log("S1", Date.now() - start, await rush.innerText());
  await save();
  start = Date.now();
  await click("ORD-113");
  await input("qty").fill("16000");
  await recalc();
  const jobs = row("ORD-113").locator("td").nth(14);
  await expect(jobs).toContainText("Ст2");
  await expect(jobs).toContainText("Ст7");
  await expect(jobs).not.toContainText("Ст3");
  await expect(row("ORD-113").locator("td").nth(13)).toHaveText("0");
  await expect(jobs).toContainText("1 192 шт.");
  console.log("S2", Date.now() - start, await jobs.innerText());
  await save();
  await click("Параметры");
  await input("asof").fill("2026-12-10T15:45");
  await recalc();
  await save();
  await click("Персонал");
  const staff = page
    .locator("table")
    .first()
    .locator("tbody tr")
    .filter({ hasText: "Полиэтилен" })
    .filter({ hasText: "2 смена" });
  await expect(staff.locator("td").nth(3)).toHaveText("2 м / 3 ж");
  start = Date.now();
  await click("Невыход");
  await page.getByLabel("Бригада").selectOption({ index: 1 });
  await input("m").fill("2");
  await recalc();
  const after = page
    .locator("tbody tr")
    .filter({ hasText: "Полиэтилен" })
    .filter({ hasText: "2 смена" });
  await expect(after.locator("td").nth(3)).toHaveText("0 м / 3 ж");
  await expect(after.locator("td").nth(6)).toContainText("2 м");
  await expect(after.locator("td").nth(7)).toHaveText("0 м / 0 ж");
  console.log("S3", Date.now() - start, await after.innerText());
});
