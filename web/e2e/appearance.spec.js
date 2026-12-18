import { test, expect } from "@playwright/test";
test("Оформление: контраст, отмена, сохранение, системная тема", async ({
  page,
}) => {
  const btn = (name) => page.getByRole("button", { name, exact: true }).first();
  const click = (name) => btn(name).click();
  const root = page.locator("html");
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.goto("/");
  await click("Настройки");
  for (const [theme, label] of [
    ["soft", "Мягкая"],
    ["warm", "Тёплая"],
    ["dark", "Графит"],
  ]) {
    await click(label);
    await expect(root).toHaveAttribute("data-theme", theme);
    const pairs = await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      const color = (k) => style.getPropertyValue("--" + k).trim();
      const lum = (c) =>
        c
          .slice(1)
          .match(/../g)
          .reduce((a, v, i) => {
            const x = parseInt(v, 16) / 255;
            return (
              a +
              [0.2126, 0.7152, 0.0722][i] *
                (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
            );
          }, 0.05);
      const ratio = (a, b) => {
        const r = lum(a) / lum(b);
        return Math.max(r, 1 / r);
      };
      const measure = (name) => {
        const [fg, bg] = name.split("/");
        return [name, ratio(color(fg), color(bg))];
      };
      return {
        text: [
          "ink/paper",
          "ink/page",
          "ink/control",
          "muted/control",
          "ink/night-track",
          "blue/segment",
          "muted/paper",
          "blue/paper",
          "blue/tint",
          "tab-text/tab",
          "muted/shade",
          "muted/page",
          "muted/hover",
          "nav-muted/nav",
          "nav-ink/nav-hover",
          "action-text/action",
          "blue/hover",
          "blue/page",
          "first-text/first",
          "second-text/second",
          "warn-ink/warning",
          "danger/danger-fill",
          "danger/paper",
          "on-tint/tint",
          "on-mint/mint",
        ].map(measure),
        controls: [
          // Отдельно проверяем различимость самих смен по светлоте.
          "first/second",
          "field/control",
          "field/paper",
          "field/page",
          "field/shade",
          "focus/page",
          "focus/paper",
          "focus/shade",
          "switch-thumb/action",
          "first-edge/first",
          "second-edge/second",
          "first-edge/paper",
          "second-edge/shade",
          "switch-thumb/field",
        ].map(measure),
      };
    });
    for (const [group, entries] of Object.entries(pairs)) {
      for (const [name, value] of entries)
        expect(value, theme + " " + name).toBeGreaterThanOrEqual(
          group === "text" ? 4.5 : 3,
        );
    }
  }
  await click("Отмена");
  await expect(root).toHaveAttribute("data-theme", "soft");
  await click("Настройки");
  await click("Графит");
  await click("120%");
  await click("Плотные");
  await page.getByLabel("Штриховка второй смены").check();
  await page.getByLabel("Чередовать фон строк").check();
  await page.waitForTimeout(300);
  await page.screenshot({ path: "ui-review/preferences.png" });
  await click("Применить");
  await expect(root).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(root).toHaveAttribute("data-size", "extra");
  await expect(root).toHaveAttribute("data-density", "compact");
  await expect(root).toHaveAttribute("data-pattern", "true");
  await expect(page).toHaveURL(/settings$/);
  await expect(page.getByRole("heading", { name: "Настройки" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await click("План производства");
  await expect(page.locator(".track").first()).toBeVisible();
  await page.screenshot({ path: "ui-review/graphite.png" });
  for (const title of [
    "Заказы",
    "Персонал",
    "Материалы",
    "Импорт данных",
    "История версий",
  ]) {
    await click(title);
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBeTruthy();
  }
  await click("Настройки");
  await click("Сбросить");
  await click("Системная");
  await click("Применить");
  await expect(root).toHaveAttribute("data-size", "normal");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(root).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(root).toHaveAttribute("data-theme", "soft");
});
test("Переход в настройки сохраняет заказ и отменяет неприменённую тему", async ({
  page,
}) => {
  await page.setViewportSize({ width: 785, height: 901 });
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await page.goto("/orders");
  await click("ORD-109");
  await page.getByLabel("Количество, шт.").fill("555");
  await click("Применить");
  await click("Настройки");
  await expect(page).toHaveURL(/settings$/);
  await click("Тёплая");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "warm");
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBeTruthy();
  await page.goBack();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "soft");
  await click("ORD-109");
  await expect(page.getByLabel("Количество, шт.")).toHaveValue("555");
});
test("Пользовательские цвета: предпросмотр, ввод HEX, сохранение, отмена и сброс", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1338, height: 901 });
  await page.goto("/settings");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  const hex = (name) => page.getByLabel("HEX: " + name);
  const check = async (selector, bg, fg) => {
    const item = page.locator(selector).first();
    await expect(item).toHaveCSS("background-color", bg);
    await expect(item).toHaveCSS("color", fg);
  };
  await hex("Первая смена").fill("invalid");
  await expect(page.getByRole("button", { name: "Применить" })).toBeDisabled();
  await hex("Первая смена").fill("#371650");
  await hex("Вторая смена").fill("c5f5d4");
  await hex("Активная вкладка").fill("#203c46");
  await page.locator("#shade-action").fill("#ffd585");
  await check(".sampleBar", "rgb(55, 22, 80)", "rgb(255, 255, 255)");
  await check(".sampleBar.late", "rgb(197, 245, 212)", "rgb(23, 35, 54)");
  await check("aside .active", "rgb(32, 60, 70)", "rgb(255, 255, 255)");
  await check(
    ".colorSample span:last-child",
    "rgb(255, 213, 133)",
    "rgb(23, 35, 54)",
  );
  await click("Применить");
  await page.reload();
  await expect(hex("Первая смена")).toHaveValue("#371650");
  await page.screenshot({
    path: "ui-review/custom-colors.png",
    fullPage: true,
  });
  await click("Вернуть цвет темы: Первая смена");
  await expect(hex("Первая смена")).toHaveValue("#BEE4F6");
  await click("Отмена");
  await expect(hex("Первая смена")).toHaveValue("#371650");
  await click("План производства");
  await check(".batch", "rgb(55, 22, 80)", "rgb(255, 255, 255)");
  await check(".batch.late", "rgb(197, 245, 212)", "rgb(23, 35, 54)");
  await check("aside .active", "rgb(32, 60, 70)", "rgb(255, 255, 255)");
  await check(".primary", "rgb(255, 213, 133)", "rgb(23, 35, 54)");
  await click("Настройки");
  await click("Сбросить");
  await click("Применить");
  await page.reload();
  await expect(hex("Первая смена")).toHaveValue("#BEE4F6");
});

test("Близкие цвета смен можно заменить отдельно, сохраняя свой акцент", async ({
  page,
}) => {
  await page.goto("/settings");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  const hex = (name) => page.getByLabel("HEX: " + name);
  await click("Графит");
  const day = hex("Первая смена");
  const evening = hex("Вторая смена");
  await expect(day).toHaveValue("#8ACBE0");
  await expect(evening).toHaveValue("#36486E");
  await hex("Основной акцент").fill("#76ACCA");
  await day.fill("#204C60");
  await evening.fill("#344569");
  await expect(page.locator(".shiftHint")).toBeVisible();
  await click("Вернуть цвета смен");
  await expect(page.locator(".shiftHint")).toHaveCount(0);
  await click("Применить");
  await page.reload();
  await expect(day).toHaveValue("#8ACBE0");
  await expect(evening).toHaveValue("#36486E");
  await expect(hex("Основной акцент")).toHaveValue("#76ACCA");
  await click("План производства");
  await expect(page.locator(".batch.late").first()).toHaveAccessibleName(
    /2-я смена/,
  );
  await expect(page.locator(".batch:not(.late)").first()).toHaveAccessibleName(
    /1-я смена/,
  );
  await expect(page.locator(".batch.late").first()).toHaveCSS(
    "background-color",
    "rgb(54, 72, 110)",
  );
  await click("По датам");
  await expect(page.locator(".job.second").first()).toHaveCSS(
    "background-color",
    "rgb(54, 72, 110)",
  );
});
