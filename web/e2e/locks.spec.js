import { expect, test } from "@playwright/test";

const batch = (page, id) =>
  page.locator('.batch[aria-label^="ORD-' + id + '"]');
const pinned = (page) => page.locator('.batch[aria-label*="Закреплено"]');
const ctrl = { modifiers: ["Control"] };

test("Правый клик, короткая партия и снятие из карточки без потери заказа", async ({
  page,
}) => {
  await page.goto("/schedule");
  const short = batch(page, 109);
  await short.click({ button: "right" });
  await page.getByRole("menuitem", { name: "Закрепить", exact: true }).click();
  await expect(
    short.locator(".jobCaption .jobLockMark, .inside .jobLockMark"),
  ).toBeVisible();
  await expect(
    page.getByText("Снять закрепление", { exact: true }),
  ).toHaveCount(0);
  await short.click();
  const panel = page.locator(".orderInspector");
  await panel
    .getByRole("button", { name: /^Снять закрепление · ORD-109/ })
    .click();
  await expect(
    panel.getByRole("button", { name: /^Закрепить · ORD-109/ }),
  ).toBeVisible();
  await expect(pinned(page)).toHaveCount(0);
  await page
    .getByRole("button", { name: "Отменить снятие", exact: true })
    .click();
  await expect(pinned(page)).toHaveCount(1);
  await expect(panel.locator(".pager")).toContainText("ORD-109");
});
test("Массовое закрепление, смешанная группа, фильтр и снятие всей группы", async ({
  page,
}) => {
  await page.goto("/schedule");
  for (const id of [108, 109]) await batch(page, id).click(ctrl);
  await page
    .getByRole("button", { name: "Закрепить (2)", exact: true })
    .click();
  await expect(pinned(page)).toHaveCount(2);
  await batch(page, 108).click(ctrl);
  await batch(page, 110).click(ctrl);
  await expect(page.locator(".lockAction")).toHaveCount(2);
  await page
    .getByRole("button", { name: "Закрепить (1)", exact: true })
    .click();
  await expect(pinned(page)).toHaveCount(3);
  await page.getByRole("button", { name: "Только закреплённые" }).click();
  await expect(page.locator(".batch")).toHaveCount(3);
  await page.getByRole("button", { name: "Пересчитать", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Отменить закрепление", exact: true }),
  ).toHaveCount(0);
  for (const id of [108, 109, 110]) await batch(page, id).click(ctrl);
  await batch(page, 110).click({ button: "right" });
  await page.getByRole("menuitem", { name: "Снять закрепление (3)" }).click();
  await expect(pinned(page)).toHaveCount(0);
  await expect(page.locator(".lockFilter")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await expect(batch(page, 103)).toBeVisible();
});
test("По датам: закрепление в списке заданий станка и управление с графика", async ({
  page,
}) => {
  await page.goto("/schedule");
  await page.locator('[data-machine="Ст1"] > button').first().click();
  await page
    .locator(".machineInspector")
    .getByRole("button", { name: /^Закрепить · ORD-103/ })
    .click();
  await expect(batch(page, 103)).toHaveAttribute("aria-label", /Закреплено/);
  await page.getByRole("button", { name: "По датам", exact: true }).click();
  await page.locator(".lockFilter").click();
  const job = page.locator(".slot button.job");
  await expect(job).toHaveCount(1);
  await expect(job.locator(".jobLockMark")).toBeVisible();
  await job.click({ button: "right" });
  await page.getByRole("menuitem", { name: "Снять закрепление" }).click();
  await expect(page.locator(".slot .jobLockMark")).toHaveCount(0);
  await expect(page.locator(".lockFilter")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
});
