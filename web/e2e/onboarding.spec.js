import { expect, test } from "@playwright/test";

// Здесь проверяем само обучение, поэтому отключаем общий opt-out из playwright.config.js.
test.use({ storageState: { cookies: [], origins: [] } });

const steps = [
  "Главный экран — план производства",
  "Все заказы собраны вместе",
  "Новый заказ добавляется за минуту",
  "Сначала проверьте, потом сохраняйте",
  "Люди и смены под контролем",
  "Материалы и остатки",
  "Загрузить книгу Excel",
  "Можно вернуться к прошлой версии",
  "Справочники — основа расчёта",
  "Настройте приложение под себя",
];

const storageKey = "bionix.onboarding.v2:demo";

function stored(page) {
  return page.evaluate((key) => {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  }, storageKey);
}

async function clearTraining(page) {
  await page.goto("/?training=off");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/?training=off");
  await expect(page.locator(".layout")).toBeVisible();
}

async function openTourFromMenu(page) {
  const openNavigation = page.getByRole("button", { name: "Открыть навигацию" });
  if (await openNavigation.isVisible()) await openNavigation.click();
  await page.locator(".trainingMenu").click();
  await expect(page.getByRole("dialog")).toBeVisible();
}

test("Обучение: автозапуск, все шаги, завершение, повторный запуск и продолжение", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.goto("/");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible({ timeout: 5000 });
  await expect(page.locator("#training-title")).toHaveText(
    "Здравствуйте! Давайте посмотрим, как всё устроено",
  );
  await expect(page.locator("#training-title")).toBeFocused();
  await expect(page.locator(".layout")).toHaveAttribute("inert", "");
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.style.overflow),
    )
    .toBe("hidden");

  await dialog.getByRole("button", { name: "Начать обучение" }).click();
  const progress = dialog.getByRole("progressbar");
  for (let index = 0; index < steps.length; index += 1) {
    await expect(page.locator("#training-title")).toHaveText(steps[index]);
    await expect(page.locator("#training-title")).toBeFocused();
    await expect(progress).toHaveAttribute("aria-valuenow", String(index + 1));
    await expect(progress).toHaveAttribute("aria-label", `Шаг ${index + 1} из 10`);
    if (index < steps.length - 1) {
      await dialog.getByRole("button", { name: "Далее", exact: true }).click();
    }
  }
  await expect.poll(() => stored(page)).toMatchObject({
    status: "progress",
    step: 9,
  });

  await dialog.getByRole("button", { name: "Завершить", exact: true }).click();
  await expect(page.locator("#training-title")).toHaveText(
    "Готово! Теперь всё знакомо",
  );
  await expect.poll(() => stored(page)).toMatchObject({
    status: "done",
    step: 9,
  });
  await dialog
    .getByRole("button", { name: "Перейти в приложение" })
    .click();
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(/schedule$/);
  await expect(page.locator(".layout")).not.toHaveAttribute("inert", "");
  await expect
    .poll(() => page.evaluate(() => document.documentElement.style.overflow))
    .toBe("");
  await expect(
    page.getByRole("button", { name: "Обучение пройдено. Открыть" }),
  ).toBeVisible();

  // После завершения автозапуск больше не появляется.
  await page.reload();
  await page.waitForTimeout(1100);
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // Ручной запуск из меню и повторное прохождение.
  const launcher = page.locator(".trainingMenu");
  await launcher.click();
  await expect(dialog).toBeVisible();
  await expect(page.locator("#training-title")).toHaveText(
    "Вы уже знакомы с приложением",
  );
  await dialog.getByRole("button", { name: "Пройти ещё раз" }).click();
  await expect(page.locator("#training-title")).toHaveText(steps[0]);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(/schedule$/);
  await expect(launcher).toBeFocused();
  await expect.poll(() => stored(page)).toMatchObject({
    status: "progress",
    step: 0,
  });

  // Незавершённое обучение продолжается с сохранённого места.
  await page.reload();
  await expect(dialog).toBeVisible({ timeout: 5000 });
  await expect(page.locator("#training-title")).toHaveText(
    "Остановились на шаге 1",
  );
  await dialog.getByRole("button", { name: "Продолжить с шага 1" }).click();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#training-title")).toHaveText(steps[1]);
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#training-title")).toHaveText(steps[2]);
  await expect.poll(() => stored(page)).toMatchObject({
    status: "progress",
    step: 2,
  });
  await page.reload();
  await expect(dialog).toBeVisible({ timeout: 5000 });
  await expect(page.locator("#training-title")).toHaveText(
    "Остановились на шаге 3",
  );
  await dialog.getByRole("button", { name: "Начать сначала" }).click();
  await expect(page.locator("#training-title")).toHaveText(steps[0]);
  await expect.poll(() => stored(page)).toMatchObject({
    status: "progress",
    step: 0,
  });
});

test("Обучение: автозапуск не теряется при автоматическом переходе в другой раздел", async ({
  page,
}) => {
  // Как при входе в пустое рабочее пространство: приложение само уводит
  // с главного экрана на «Импорт» ещё до того, как покажется обучение.
  await page.addInitScript(() => {
    window.addEventListener("load", () => {
      setTimeout(() => {
        history.replaceState(null, "", "/orders");
        dispatchEvent(new PopStateEvent("popstate"));
      }, 400);
    });
  });
  await page.goto("/");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible({ timeout: 5000 });
  await expect(page.locator("#training-title")).toHaveText(
    "Здравствуйте! Давайте посмотрим, как всё устроено",
  );
  await expect(page).toHaveURL(/orders$/);
  await dialog.getByRole("button", { name: "Пропустить обучение" }).click();
  await expect(dialog).toHaveCount(0);
});

test("Обучение: пропуск, настройки и отдельное отключение автозапуска", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto("/");
  let dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible({ timeout: 5000 });
  await dialog.getByRole("button", { name: "Пропустить обучение" }).click();
  await expect(dialog).toHaveCount(0);
  await expect.poll(() => stored(page)).toMatchObject({
    status: "skipped",
    step: 0,
    hidden: false,
  });
  await page.reload();
  await page.waitForTimeout(1100);
  await expect(page.getByRole("dialog")).toHaveCount(0);

  const openSettings = () =>
    page.getByRole("button", { name: "Настройки", exact: true }).first().click();
  await openSettings();
  const section = page.locator(".trainingSettings");
  await expect(section.getByRole("heading", { name: "Обучение" })).toBeVisible();
  await expect(section).toContainText("Пропущено");
  await expect(
    section.getByRole("checkbox", { name: "Показывать при входе" }),
  ).toBeChecked();
  await section
    .getByRole("checkbox", { name: "Показывать при входе" })
    .uncheck();
  await expect.poll(() => stored(page)).toMatchObject({
    status: "skipped",
    hidden: true,
  });
  await page.reload();
  await expect(
    section.getByRole("checkbox", { name: "Показывать при входе" }),
  ).not.toBeChecked();
  await expect(section).toContainText("Обучение не будет открываться само");

  // Запуск из настроек сразу открывает первый шаг, даже если автозапуск выключен.
  await section.getByRole("button", { name: "Пройти заново" }).click();
  dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(page.locator("#training-title")).toHaveText(steps[0]);
  await expect.poll(() => stored(page)).toMatchObject({
    status: "progress",
    step: 0,
    hidden: true,
  });
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(/schedule$/);

  // Закрытие на шаге переносит в раздел, о котором шла речь.
  await openSettings();
  await expect(section).toContainText("Остановились на шаге 1 из 10");
  await expect(
    section.getByRole("progressbar", { name: "Прогресс обучения" }),
  ).toHaveAttribute("aria-valuenow", "1");
  await section
    .getByRole("checkbox", { name: "Показывать при входе" })
    .check();
  await expect.poll(() => stored(page)).toMatchObject({ hidden: false });
  await section.getByRole("button", { name: "Продолжить" }).click();
  await expect(dialog).toBeVisible();
  await expect(page.locator("#training-title")).toHaveText(steps[0]);
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#training-title")).toHaveText(steps[1]);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(/orders$/);

  // «Начать заново» в настройках сразу начинает с первого шага.
  await openSettings();
  await expect(section).toContainText("Остановились на шаге 2 из 10");
  await section.getByRole("button", { name: "Начать заново" }).click();
  await expect(dialog).toBeVisible();
  await expect(page.locator("#training-title")).toHaveText(steps[0]);
  await expect.poll(() => stored(page)).toMatchObject({
    status: "progress",
    step: 0,
  });
  await dialog.getByRole("button", { name: "Закрыть обучение" }).click();
  await expect(dialog).toHaveCount(0);
});

test("Обучение: отключённый автозапуск не мешает открыть обучение вручную", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto("/settings");
  const section = page.locator(".trainingSettings");
  await expect(section).toContainText("Ещё не начато");
  const auto = section.getByRole("checkbox", { name: "Показывать при входе" });
  await expect(auto).toBeChecked();
  await auto.uncheck();
  await expect.poll(() => stored(page)).toMatchObject({
    status: "new",
    hidden: true,
  });

  await page
    .getByRole("button", { name: "План производства", exact: true })
    .first()
    .click();
  await page.waitForTimeout(1100);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await page.waitForTimeout(1100);
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.locator(".trainingMenu").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(page.locator("#training-title")).toHaveText(
    "Здравствуйте! Давайте посмотрим, как всё устроено",
  );
  const autoInTour = dialog.getByRole("checkbox", {
    name: "Показывать при следующем входе",
  });
  await expect(autoInTour).not.toBeChecked();
  await autoInTour.check();
  await expect.poll(() => stored(page)).toMatchObject({ hidden: false });
  await dialog.getByRole("button", { name: "Закрыть обучение" }).click();
  await expect(dialog).toHaveCount(0);

  // Теперь при следующем входе обучение снова запускается само.
  await page.reload();
  await expect(page.getByRole("dialog")).toBeVisible({ timeout: 5000 });
});

test("Обучение: клавиатура, ловушка фокуса и уменьшение движения", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible({ timeout: 5000 });
  await expect(page.locator("#training-title")).toBeFocused();

  const insideDialog = () =>
    page.evaluate(() => {
      const active = document.activeElement;
      return Boolean(active && active.closest(".trainingDialog"));
    });

  await page.keyboard.press("Shift+Tab");
  await expect(
    dialog.getByRole("checkbox", { name: "Показывать при следующем входе" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole('button', { name: 'Практический тренажёр' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(
    dialog.getByRole("button", { name: "Закрыть обучение" }),
  ).toBeFocused();
  for (let index = 0; index < 8; index += 1) {
    await page.keyboard.press("Tab");
    expect(await insideDialog()).toBe(true);
  }

  await expect(page.locator(".trainingDialog")).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect(page.locator(".trainingWindow").first()).toHaveCSS(
    "animation-name",
    "none",
  );

  await dialog.getByRole("button", { name: "Начать обучение" }).click();
  await expect(page.locator("#training-title")).toHaveText(steps[0]);
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#training-title")).toHaveText(steps[0]);
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#training-title")).toHaveText(steps[1]);
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#training-title")).toHaveText(steps[0]);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(/schedule$/);
});

test("Обучение помещается на компьютере, планшете и телефоне", async ({
  page,
}) => {
  test.setTimeout(90000);
  const viewports = [
    [1440, 940],
    [768, 1024],
    [390, 844],
    [360, 640],
  ];
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    await clearTraining(page);
    await openTourFromMenu(page);
    const dialog = page.getByRole("dialog");

    const fits = async (label) => {
      const result = await page.evaluate(() => {
        const rect = (selector) =>
          document.querySelector(selector)?.getBoundingClientRect();
        const dialog = rect(".trainingDialog");
        const art = rect(".trainingArt");
        const windowRect = rect(".trainingWindow");
        const primary = rect(".trainingNav .trainingPrimary");
        const within = (inner, outer, slack = 1.5) =>
          Boolean(
            inner &&
              outer &&
              inner.left >= outer.left - slack &&
              inner.right <= outer.right + slack &&
              inner.top >= outer.top - slack &&
              inner.bottom <= outer.bottom + slack,
          );
        return {
          dialogInViewport: within(dialog, {
            left: 0,
            top: 0,
            right: innerWidth,
            bottom: innerHeight,
          }),
          windowInArt: !primary ? within(windowRect, art) : (() => {
            const ring = rect(".guideRing");
            const target = rect("[data-guided]") || rect('[data-guide="' +
              (document.querySelector('[role=progressbar]').getAttribute("aria-valuenow") === "3" ? "create" : "check") + '"]');
            return within(target, ring) && ring.top >= -4 && ring.bottom <= innerHeight + 4 &&
              (ring.right < dialog.left || ring.bottom < dialog.top || ring.top > dialog.bottom);
          })(),
          primaryInViewport: primary
            ? primary.top >= 0 &&
              primary.bottom <= innerHeight &&
              primary.left >= 0 &&
              primary.right <= innerWidth
            : null,
          noHorizontalOverflow:
            document.documentElement.scrollWidth <= innerWidth &&
            document.body.scrollWidth <= innerWidth,
          panelOverflow:
            document.querySelector(".trainingPanel").scrollWidth <=
            document.querySelector(".trainingPanel").clientWidth + 1,
        };
      });
      expect(result, `${width}×${height} ${label}`).toMatchObject({
        dialogInViewport: true,
        windowInArt: true,
        noHorizontalOverflow: true,
        panelOverflow: true,
      });
      if (result.primaryInViewport !== null) {
        expect(result.primaryInViewport, `${width}×${height} ${label}`).toBe(
          true,
        );
      }
    };

    await fits("приветствие");
    await dialog.getByRole("button", { name: "Начать обучение" }).click();
    for (let index = 0; index < steps.length; index += 1) {
      await expect(page.locator("#training-title")).toHaveText(steps[index]);
      await fits(`шаг ${index + 1}`);
      if (index < steps.length - 1) {
        await dialog.getByRole("button", { name: "Далее", exact: true }).click();
      }
    }
    await dialog.getByRole("button", { name: "Завершить", exact: true }).click();
    await expect(page.locator("#training-title")).toHaveText(
      "Готово! Теперь всё знакомо",
    );
    await fits("финал");
    await dialog
      .getByRole("button", { name: "Перейти в приложение" })
      .click();
    await expect(dialog).toHaveCount(0);
  }
});
