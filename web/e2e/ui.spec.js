import { test, expect } from "@playwright/test";
test("Дневная шкала, сетка, фильтры, переход из задания и поиск материалов", async ({
  page,
}) => {
  await page.goto("/");
  const button = (name) =>
    page.getByRole("button", { name, exact: true }).first();
  await button("По датам").click();
  await expect(page.locator(".slot").first()).toBeVisible();
  await button("День").click();
  await page.getByLabel("Участок", { exact: true }).selectOption("Полиэтилен");
  await page.locator(".batch").filter({ hasText: "ORD-113" }).first().click();
  await expect(page.locator(".orderInspector .pager")).toContainText("ORD-113");
  await button("Открыть в заказах").click();
  await expect(button("ORD-113")).toBeVisible();
  await button("Расчёт").click();
  await expect(page.getByText("Плёнка, кг", { exact: true })).toBeVisible();
  await button("Все столбцы").click();
  await expect(page.getByText("Комментарий", { exact: true })).toBeVisible();
  await button("Сбросить фильтры").click();
  await button("Обзор").click();
  await expect(button("ORD-109")).toBeVisible();
  await button("Материалы").click();
  await page.getByLabel("Поиск материалов").fill("SKU-009");
  await expect(page.locator("tbody tr")).toHaveCount(1);
});
test("Панель смены при ширине 785 пикселей", async ({ page }) => {
  await page.setViewportSize({ width: 785, height: 901 });
  await page.goto("/");
  await page.locator(".track").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page
      .locator(".toolbar .group > *")
      .evaluateAll((items) => items.map((x) => x.offsetHeight)),
  ).toEqual([38, 38, 38]);
  expect(
    await page
      .locator(".timeline")
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBe(0);
  expect(await page.locator("body").innerText()).not.toContain(
    String.fromCharCode(8212),
  );
});

test("Табличные цифры и подписи графика сохраняют ширину при смене масштаба текста", async ({
  page,
}) => {
  await page.goto("/schedule");
  await page.locator(".batch").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  const widths = await page.locator(".ticks").evaluate((axis) => {
    const probe = document.createElement("span");
    probe.style.cssText =
      "position:absolute;width:max-content;visibility:hidden";
    axis.append(probe);
    const sizes = ["000000", "111111", "888888"].map((digits) => {
      probe.textContent = digits;
      return probe.getBoundingClientRect().width;
    });
    probe.remove();
    return sizes;
  });
  expect(new Set(widths).size).toBe(1);
  for (const [size, scale] of [
    ["normal", 1],
    ["large", 1.1],
    ["extra", 1.2],
  ]) {
    await page.evaluate((v) => {
      document.documentElement.dataset.size = v;
    }, size);
    for (const width of [1440, 785, 1024, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(page.locator(".batch").first()).toHaveCSS(
        "font-size",
        Number((13 * scale).toFixed(1)) + "px",
      );
      await expect
        .poll(() =>
          page
            .locator(".inside,.jobCaption,.ticks span,.track > button span")
            .evaluateAll((items) =>
              items
                .filter((el) => el.scrollWidth > el.clientWidth + 1)
                .map((el) => el.textContent),
            ),
        )
        .toEqual([]);
    }
  }
});

test("Подписи остаются в пределах шкалы и выбирают свой отрезок", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".jobCaption").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1440, 785, 1024]) {
    await page.setViewportSize({ width, height: 901 });
    await expect
      .poll(() =>
        page.locator(".bars").evaluateAll((rows) =>
          rows.every((row) => {
            const bounds = row.getBoundingClientRect();
            const labels = [...row.querySelectorAll(".jobCaption,.inside")];
            const bars = [...row.querySelectorAll(".batch, .stop")];
            return labels.every((el, i) => {
              const rect = el.getBoundingClientRect();
              const bar = el.closest(".batch").getBoundingClientRect();
              return (
                rect.left >= bounds.left - 0.1 &&
                rect.right <= bounds.right + 0.1 &&
                rect.top >= bounds.top &&
                rect.bottom <= bounds.bottom &&
                el.scrollWidth <= el.clientWidth + 1 &&
                (el.classList.contains("inside")
                  ? rect.left >= bar.left && rect.right <= bar.right
                  : Math.abs(rect.top - bar.top) < 0.1 &&
                    Math.abs(rect.bottom - bar.bottom) < 0.1 &&
                    (Math.abs(rect.left - bar.right) < 0.1 ||
                      Math.abs(rect.right - bar.left) < 0.1)) &&
                (!el.classList.contains("jobCaption") ||
                  bars.every((item) => {
                    const other = item.getBoundingClientRect();
                    return (
                      rect.left >= other.right - 0.1 ||
                      rect.right <= other.left + 0.1 ||
                      rect.bottom <= other.top ||
                      rect.top >= other.bottom
                    );
                  })) &&
                labels.slice(0, i).every((other) => {
                  const b = other.getBoundingClientRect();
                  return (
                    rect.left >= b.right - 0.1 ||
                    rect.right <= b.left + 0.1 ||
                    rect.bottom <= b.top ||
                    rect.top >= b.bottom
                  );
                })
              );
            });
          }),
        ),
      )
      .toBe(true);
    if (width === 785) {
      const label = page
        .locator(".bars .jobCaption")
        .filter({ hasText: "ORD-109" });
      await label.click();
      await expect(page.locator(".orderInspector .pager")).toContainText(
        "ORD-109",
      );
      await page
        .locator(".bars .jobCaption")
        .filter({ hasText: "ORD-108" })
        .click();
      await expect(page.locator(".orderInspector .pager")).toContainText(
        "ORD-108",
      );
    }
  }
});

test("Масштаб дня, выбор короткой партии, сдвиг окна и возврат", async ({
  page,
}) => {
  for (const width of [785, 1440]) {
    await page.setViewportSize({ width, height: 901 });
    await page.goto("/");
    const button = (name) => page.getByRole("button", { name, exact: true });
    const short = page.locator(".batch[aria-label^='ORD-109']");
    const total = page.locator(".bars .batch");
    await short.locator(".jobCaption").click();
    const count = await total.count();
    const original = await short.boundingBox();
    await button("Приблизить ORD-109").click();
    await expect(page.locator(".timeZoom output")).toHaveText("16×");
    await expect(page.locator(".timePan output")).toHaveText("10:00–11:00");
    await expect(short.locator(".inside")).toContainText("ORD-109");
    expect((await short.boundingBox()).width).toBeCloseTo(
      original.width * 16,
      0,
    );
    await expect(button("Увеличить масштаб")).toBeDisabled();
    await button("Позже").click();
    await expect(page.locator(".timePan output")).toHaveText("10:30–11:30");
    const slider = page.getByRole("slider");
    await slider.press("End");
    await expect(page.locator(".timePan output")).toHaveText("23:00–24:00");
    await expect(button("Позже")).toBeDisabled();
    await expect(short).toHaveCount(0);
    await slider.press("Home");
    await expect(button("Раньше")).toBeDisabled();
    await button("Приблизить ORD-109").click();
    await expect(short).toBeVisible();
    await button("Весь день").click();
    await expect(total).toHaveCount(count);
    await expect(short.locator(".jobCaption")).toBeVisible();
    await expect(button("Уменьшить масштаб")).toBeDisabled();
    for (const scale of [2, 4, 8, 16]) {
      await button("Увеличить масштаб").click();
      await expect(page.locator(".timeZoom output")).toHaveText(scale + "×");
      await expect(short).toBeVisible();
      await expect(page.locator(".batch.late")).toHaveCount(0);
    }
    await button("Уменьшить масштаб").click();
    await expect(page.locator(".timeZoom output")).toHaveText("8×");
    await button("Весь день").click();
    await expect(page.locator(".batch.late")).toBeVisible();
  }
});
