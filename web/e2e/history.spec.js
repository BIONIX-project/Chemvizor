import { expect, test } from "@playwright/test";

const job = (page, id) => page.locator('.batch[aria-label^="ORD-' + id + '"]');
const pinned = (page) => page.locator('.batch[aria-label*="Закреплено"]');
async function toggle(page, id) {
  await job(page, id).click({ button: "right" });
  await page.getByRole("menuitem").click();
}
test("История графика: переход в начало, вперёд, отмена и новая ветвь", async ({
  page,
}) => {
  await page.goto("/schedule");
  await toggle(page, 108);
  await expect(pinned(page)).toHaveCount(1);
  await toggle(page, 109);
  await expect(pinned(page)).toHaveCount(2);
  const history = page.getByRole("button", { name: "История действий" });
  await history.click();
  const steps = page.locator(".graphSteps button");
  await expect(steps).toHaveCount(3);
  await expect(steps.last()).toHaveAttribute("aria-current", "step");
  await steps.first().click();
  await expect(pinned(page)).toHaveCount(0);
  await history.click();
  await steps.last().click();
  await expect(pinned(page)).toHaveCount(2);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.keyboard.press("Control+z");
  await expect(pinned(page)).toHaveCount(1);
  await page.keyboard.press("Control+y");
  await expect(pinned(page)).toHaveCount(2);
  await page.getByRole("button", { name: "Отменить закрепление" }).click();
  await toggle(page, 110);
  await expect(job(page, 110)).toHaveAttribute("aria-label", /Закреплено/);
  await page.keyboard.press("Control+y");
  await expect(job(page, 109)).not.toHaveAttribute("aria-label", /Закреплено/);
  await history.click();
  await expect(steps).toHaveCount(3);
  await expect(steps.last()).toContainText("ORD-110");
});
test("Возврат групповой правки из календаря и защита полей и диалогов", async ({
  page,
}) => {
  await page.goto("/schedule");
  for (const id of [108, 109])
    await job(page, id).click({ modifiers: ["Control"] });
  await page.getByRole("button", { name: "Закрепить (2)" }).click();
  await expect(pinned(page)).toHaveCount(2);
  await page.getByLabel("Дата смены").focus();
  await page.keyboard.press("Control+z");
  await expect(pinned(page)).toHaveCount(2);
  await page.getByRole("button", { name: "По датам", exact: true }).click();
  const locks = page.locator(".slot .jobLockMark");
  await page.keyboard.press("Control+z");
  await expect(locks).toHaveCount(0);
  await page.keyboard.press("Control+y");
  await expect(locks).toHaveCount(2);
  await page.getByRole("button", { name: "История действий" }).click();
  await page.keyboard.press("Control+z");
  await expect(locks).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Пересчитать", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Отменить пересчёт" }),
  ).toBeEnabled();
  await page.keyboard.press("Control+z");
  await page.keyboard.press("Control+z");
  await expect(locks).toHaveCount(0);
});

test("Доступ к исходному состоянию после более чем 20 действий", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.goto("/schedule");
  for (let n = 1; n <= 21; n++) {
    await toggle(page, 109);
    await expect(pinned(page)).toHaveCount(n % 2);
  }
  await page.getByRole("button", { name: "История действий" }).click();
  const steps = page.locator(".graphSteps button");
  await expect(steps).toHaveCount(22);
  await steps.first().click();
  await expect(pinned(page)).toHaveCount(0);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.keyboard.press("Control+y");
  await expect(pinned(page)).toHaveCount(1);
});
