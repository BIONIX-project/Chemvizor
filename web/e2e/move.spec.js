import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 1440, height: 940 } });
/** Смещение в часах вычисляем по фактической ширине всей дневной шкалы. */
async function drag(page, order, machine, hours, cancel = false) {
  const job = page.locator('.batch[aria-label^="' + order + '"]').first();
  const bar = page.locator('[data-machine="' + machine + '"] .bars');
  const box = await job.boundingBox();
  const target = await bar.boundingBox();
  const x = box.x + box.width / 2;
  await page.mouse.move(x, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    x + (target.width * hours) / 16,
    target.y + target.height / 2,
    { steps: 6 },
  );
  await expect(page.locator(".moveHint")).toBeVisible();
  if (order === "ORD-107" && hours === 3.5) {
    await expect(page.locator(".moveHint")).toContainText("12:26:10");
    await page.keyboard.down("Alt");
    await expect(page.locator(".moveHint")).toContainText("Пересечение");
    await page.keyboard.up("Alt");
    await expect(page.locator(".moveHint")).toContainText("12:26:10");
  }
  if (order === "ORD-107") {
    await expect(page.locator(".track[data-available]")).toHaveCount(2);
    await expect(page.locator('[data-machine="Ст1"] .moveWindow')).toHaveCount(
      2,
    );
    await expect(page.locator('[data-machine="Ст2"] .moveWindow')).toHaveCount(
      0,
    );
  }
  if (cancel) {
    await page.keyboard.press("Escape");
    await expect(page.locator(".moveWindow")).toHaveCount(0);
  }
  await page.mouse.up();
  await expect(page.locator(".track[data-available],.moveWindow")).toHaveCount(
    0,
  );
}
test("Перенос между станками и сменами, повторное перемещение и отмена по шагам", async ({
  page,
}) => {
  await page.goto("/schedule");
  const undo = page.getByRole("button", { name: "Отменить перенос" });
  const source = page.locator(
    '[data-machine="Ст4"] .batch[aria-label^="ORD-107"]',
  );
  const dest = page.locator(
    '[data-machine="Ст1"] .batch[aria-label^="ORD-107"]',
  );
  await expect(source).toBeVisible();
  const original = await source.getAttribute("aria-label");
  await drag(page, "ORD-107", "Ст1", 8);
  await expect(dest).toHaveAttribute("aria-label", /16:40.*Закреплено/);
  await drag(page, "ORD-107", "Ст1", 1);
  await expect(dest).toHaveAttribute("aria-label", /17:40.*Закреплено/);
  await undo.click();
  await expect(dest).toHaveAttribute("aria-label", /16:40/);
  await undo.click();
  await expect(source).toHaveAttribute("aria-label", original);
  await expect(undo).toHaveCount(0);
});
test("Пересечение, неподходящий станок и Escape не меняют план", async ({
  page,
}) => {
  await page.goto("/schedule");
  const job = page.locator('.batch[aria-label^="ORD-110"]');
  await expect(job).toBeVisible();
  const original = await job.getAttribute("aria-label");
  await drag(page, "ORD-110", "Ст1", -1);
  await expect(page.locator(".moveNotice")).toContainText("Пересечение");
  await drag(page, "ORD-110", "Ст4", 1);
  await expect(page.locator(".moveNotice")).toContainText("не подходит");
  await drag(page, "ORD-110", "Ст1", 1, true);
  await expect(job).toHaveAttribute("aria-label", original);
  await expect(
    page.getByRole("button", { name: "Отменить перенос", exact: true }),
  ).toHaveCount(0);
  await expect(page.locator(".orderInspector")).toHaveCount(0);
});
test("При пересчёте перенос остаётся закреплённым", async ({ page }) => {
  await page.goto("/schedule");
  const job = page.locator('.batch[aria-label^="ORD-110"]');
  await expect(job).toBeVisible();
  await drag(page, "ORD-110", "Ст1", 1);
  await expect(job).toHaveAttribute("aria-label", /11:30.*Закреплено/);
  await page.getByRole("button", { name: "Пересчитать", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Отменить перенос", exact: true }),
  ).toHaveCount(0);
  await expect(job).toHaveAttribute("aria-label", /11:30.*Закреплено/);
});

test("Привязка точно к концу соседней партии и отмена переноса", async ({
  page,
}) => {
  await page.goto("/schedule");
  const source = page.locator(
    '[data-machine="Ст4"] .batch[aria-label^="ORD-107"]',
  );
  await expect(source).toBeVisible();
  await drag(page, "ORD-107", "Ст1", 3.5);
  await expect(
    page.locator('[data-machine="Ст1"] .batch[aria-label^="ORD-107"]'),
  ).toHaveAttribute("aria-label", /12:26:10.*Закреплено/);
  await page.getByRole("button", { name: "Отменить перенос" }).click();
  await expect(source).toBeVisible();
});

const cell = (page, machine, day) =>
  page.locator(`.slot[data-machine="${machine}"][data-day="2026-12-${day}"]`);

async function dateDrag(page, source, target, expected, cancel = false) {
  await source.evaluate((el) =>
    el.scrollIntoView({ block: "center", inline: "nearest" }),
  );
  const box = await source.boundingBox(),
    to = await target.boundingBox();
  await page.mouse.move(box.x + 45, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(to.x + 60, to.y + 30, { steps: 8 });
  await expect(page.locator(".moveHint")).toContainText(expected);
  if (cancel) await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(
    page.locator(".slot[data-drop],.slot[data-available]"),
  ).toHaveCount(0);
}

test("По датам: смена дня и станка, повторный перенос, отмена и пересчёт", async ({
  page,
}) => {
  await page.goto("/schedule");
  await page.getByRole("button", { name: "По датам" }).click();
  const first = cell(page, "Ст6", 10)
    .locator("button")
    .filter({ hasText: "ORD-114" });
  const second = cell(page, "Ст9", 11);
  const third = cell(page, "Ст9", 12);
  await dateDrag(page, first, second, "09:16:30–09:32:15");
  await expect(second).toContainText("ORD-114");
  await expect(second.locator(".jobLockMark")).toBeVisible();
  await expect(first).toHaveCount(0);
  await dateDrag(page, second.locator("button"), third, "09:16:30–09:32:15");
  await expect(third).toContainText("ORD-114");
  await expect(third.locator(".jobLockMark")).toBeVisible();
  await page.getByRole("button", { name: "Отменить перенос" }).click();
  await expect(second).toContainText("ORD-114");
  await expect(second.locator(".jobLockMark")).toBeVisible();
  await expect(third.locator("button")).toHaveCount(0);
  await page.getByRole("button", { name: "Пересчитать", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Отменить перенос", exact: true }),
  ).toHaveCount(0);
  await expect(second).toContainText("ORD-114");
  await expect(second.locator(".jobLockMark")).toBeVisible();
  await page.getByLabel("Дата смены").selectOption("1");
  await page.getByRole("button", { name: "День", exact: true }).click();
  await expect(
    page.locator('[data-machine="Ст9"] .batch[aria-label^="ORD-114"]'),
  ).toBeVisible();
});
test("По датам: срок отгрузки, несовместимость и Escape оставляют исходный план", async ({
  page,
}) => {
  await page.goto("/schedule");
  await page.getByRole("button", { name: "По датам" }).click();
  const source = cell(page, "Ст1", 10)
    .locator("button")
    .filter({ hasText: "ORD-108" });
  await dateDrag(page, source, cell(page, "Ст1", 12), "позже срока отгрузки");
  await expect(page.locator(".moveNotice")).toContainText("отгрузки");
  await dateDrag(page, source, cell(page, "Ст2", 11), "не подходит");
  await dateDrag(page, source, cell(page, "Ст1", 11), "09:03", true);
  await expect(source).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Отменить перенос", exact: true }),
  ).toHaveCount(0);
});

test("Группа в режиме дня сохраняет паузу в 10 минут 30 секунд и отменяется целиком", async ({
  page,
}) => {
  await page.goto("/schedule");
  const a = page.locator('.batch[aria-label^="ORD-108"]');
  const b = page.locator('.batch[aria-label^="ORD-110"]');
  await page.getByRole("button", { name: "Выбрать задания" }).click();
  await a.click();
  await b.click();
  await expect(page.locator("[data-selected-job]")).toHaveCount(2);
  await drag(page, "ORD-110", "Ст1", 8, true);
  await expect(page.locator("[data-selected-job]")).toHaveCount(2);
  await drag(page, "ORD-110", "Ст1", 8);
  await expect(a).toHaveAttribute(
    "aria-label",
    /17:02:30–18:19:30.*Закреплено/,
  );
  await expect(b).toHaveAttribute("aria-label", /18:30–20:25:40.*Закреплено/);
  await page
    .getByRole("button", { name: "Отменить перенос", exact: true })
    .click();
  await expect(a).toHaveAttribute("aria-label", /09:03–10:20/);
  await expect(b).toHaveAttribute("aria-label", /10:30:30–12:26:10/);
  await expect(
    page.getByRole("button", { name: "Отменить перенос", exact: true }),
  ).toHaveCount(0);
});

test("Группа по датам: запрет при одном конфликте, перенос на резервный станок и отмена", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1550, height: 1550 });
  await page.goto("/schedule");
  await page.getByRole("button", { name: "По датам" }).click();
  const pick = (id) =>
    cell(page, "Ст1", 10).locator("button").filter({ hasText: id });
  await pick("ORD-108").click({ modifiers: ["Control"] });
  await pick("ORD-110").click({ modifiers: ["Control"] });
  await dateDrag(page, pick("ORD-110"), cell(page, "Ст1", 12), "ORD-108");
  await expect(page.locator(".moveNotice")).toContainText("отгрузки");
  await expect(
    page.getByRole("button", { name: "Отменить перенос", exact: true }),
  ).toHaveCount(0);
  await expect(page.locator("[data-selected-job]")).toHaveCount(2);
  const target = cell(page, "Ст5", 11);
  await dateDrag(page, pick("ORD-110"), target, "Заданий: 2");
  await expect(target.locator("button")).toHaveCount(2);
  await expect(target).toContainText("09:03 до 10:20");
  await expect(target).toContainText("10:30:30 до 12:26:10");
  await page
    .getByRole("button", { name: "Отменить перенос", exact: true })
    .click();
  await expect(target.locator("button")).toHaveCount(0);
  await expect(pick("ORD-108")).toBeVisible();
  await expect(pick("ORD-110")).toBeVisible();
});

test("Рамка на шкале: Ctrl инвертирует исходный выбор, Esc отменяет жест, группа переносится", async ({
  page,
}) => {
  await page.goto("/schedule");
  const job = (id) =>
    page.locator('.batch[aria-label^="ORD-' + id + '"]').first();
  const selected = page.locator("[data-selected-job]");
  await expect(job(110)).toBeVisible();
  const left = await job(108).boundingBox(),
    right = await job(110).boundingBox();
  const x = right.x + right.width + 28,
    y = right.y + right.height + 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(left.x + 4, left.y + 4, { steps: 8 });
  await expect(page.locator(".jobMarquee")).toHaveText("3");
  await page.mouse.up();
  await expect(selected).toHaveCount(3);
  const label = await job(109).locator(".jobCaption").boundingBox();
  await page.keyboard.down("Control");
  await page.mouse.move(x, left.y + 1);
  await page.mouse.down();
  await page.mouse.move(label.x + 8, left.y + 16, { steps: 8 });
  await expect(selected).toHaveCount(2);
  await page.mouse.move(x - 6, left.y + 16);
  await expect(selected).toHaveCount(3);
  await page.mouse.move(label.x + 8, left.y + 16);
  await page.mouse.up();
  await page.keyboard.up("Control");
  await expect(job(109)).not.toHaveAttribute("data-selected-job", "true");
  await expect(selected).toHaveCount(2);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(left.x + 5, left.y + 3);
  await expect(selected).toHaveCount(3);
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(page.locator(".jobMarquee")).toHaveCount(0);
  await expect(selected).toHaveCount(2);
  await drag(page, "ORD-110", "Ст1", 8);
  await expect(job(110)).toHaveAttribute("aria-label", /Закреплено/);
  await expect(job(108)).toHaveAttribute("aria-label", /Закреплено/);
  await expect(job(109)).not.toHaveAttribute("aria-label", /Закреплено/);
});

test("Рамка по датам: добавление через Ctrl и сброс щелчком по пустой ячейке", async ({
  page,
}) => {
  await page.goto("/schedule");
  await page.getByRole("button", { name: "По датам" }).click();
  const source = cell(page, "Мешки_20", 10);
  const empty = cell(page, "Мешки_20", 12);
  await expect(empty).toBeVisible();
  const first = await source.locator("button").first().boundingBox();
  const last = await source.locator("button").last().boundingBox();
  const box = await empty.boundingBox();
  const selected = page.locator("[data-selected-job]");
  await page.mouse.move(box.x + 10, first.y + 2);
  await page.mouse.down();
  await page.mouse.move(first.x + 15, first.y + 18, { steps: 6 });
  await page.mouse.up();
  await expect(selected).toHaveCount(1);
  await page.mouse.move(box.x + 10, last.y + 2);
  await page.mouse.down();
  await page.mouse.move(last.x + 15, last.y + 18, { steps: 6 });
  // Вторая рамка пересекает две даты. Ctrl сохраняет ещё и первую партию.
  await expect(selected).toHaveCount(2);
  await page.keyboard.down("Control");
  await expect(selected).toHaveCount(3);
  await page.mouse.up();
  await page.keyboard.up("Control");
  await expect(selected).toHaveCount(3);
  await expect(
    cell(page, "Мешки_20", 11).locator("[data-selected-job]"),
  ).toHaveCount(1);
  await empty.click();
  await expect(selected).toHaveCount(0);
  await expect(page.locator(".orderInspector")).toHaveCount(0);
});
