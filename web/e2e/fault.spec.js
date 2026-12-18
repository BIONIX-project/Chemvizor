import { test, expect } from "@playwright/test";

test("Неизвестный адрес, анимация модели, пауза и возврат", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/unknown/path");
  await expect(page.getByRole("heading")).toHaveText("Страница не найдена");
  await expect(page.locator(".faultNumber")).toHaveText("404");
  const model = page.locator(".machineArt canvas");
  const pause = page.getByRole("button", { name: "Приостановить анимацию" });
  await expect(pause).toBeVisible();
  // Кнопка в углу меняет значок и фон независимо от остановки WebGL.
  const frame = () =>
    model.screenshot({
      mask: [page.locator(".playControl")],
      animations: "disabled",
    });
  const first = await frame();
  await expect.poll(async () => first.equals(await frame())).toBe(false);
  await pause.click();
  await expect(
    page.getByRole("button", { name: "Включить анимацию" }),
  ).toBeVisible();
  const still = await frame();
  for (let i = 0; i < 3; i++) expect(still.equals(await frame())).toBe(true);
  await page.getByRole("button", { name: "Включить анимацию" }).click();
  await page.getByText("К плану производства").click();
  await expect(page.locator(".timeline")).toBeVisible();
  await page.goBack();
  await expect(page.locator(".faultNumber")).toHaveText("404");
});
test("Статичная модель без WebGL и навигация на телефоне", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/errors/403");
  const nav = page.getByRole("navigation", { name: "Страницы с 3D-моделями" });
  for (const id of ["line", "404", "429", "500", "503", "offline", "403"]) {
    const path = id === "line" ? "/login" : "/errors/" + id;
    await expect(nav.getByRole("link")).toHaveCount(7);
    await nav.locator('a[href="' + path + '"]').click();
    await expect(nav.locator('[aria-current="page"]')).toHaveAttribute(
      "href",
      path,
    );
    await expect(page.locator(".machineArt")).toHaveAttribute("data-model", id);
    await expect(page.getByRole("img", { name: "BIONIX" })).toHaveJSProperty(
      "naturalWidth",
      462,
    );
    await expect
      .poll(() =>
        page.locator(".machineArt img").evaluate((e) => e.naturalWidth),
      )
      .toBeGreaterThan(200);
    await expect(page.locator(".playControl")).toHaveCount(0);
    expect(
      await page
        .locator(".entry")
        .evaluate((e) => e.scrollWidth - e.clientWidth),
    ).toBe(0);
  }
});
test("Уменьшение движения запускает сцену на паузе", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/errors/500");
  await expect(
    page.getByRole("button", { name: "Включить анимацию" }),
  ).toBeVisible();
});
test("Ошибки при открытии и повторное чтение сессии и книг", async ({
  page,
}) => {
  let status = 503;
  await page.route("**/api/v1/**", (r) => {
    const session = r.request().url().endsWith("/auth/me");
    if (session && [403, 500, 0].includes(status))
      return r.fulfill({
        json: {
          user: { id: "test", login: "Тест", role: "planner" },
          csrf_token: "fixture",
        },
      });
    if (!status) return r.fulfill({ json: { items: [] } });
    return r.fulfill({
      status,
      headers: { "Retry-After": "1" },
      json: { error: { message: "test", issues: [] } },
    });
  });
  await page.goto("http://127.0.0.1:5178/schedule");
  for (const next of [429, 403, 500, 0]) {
    await expect(page.locator(".faultNumber")).toHaveText(String(status));
    await expect(page.locator(".sceneNav")).toHaveCount(0);
    if (status === 429)
      await expect(
        page.getByRole("button", { name: /Повтор через/ }),
      ).toBeDisabled();
    status = next;
    await page.getByText("Повторить запрос").click();
  }
  await expect(
    page.getByRole("heading", { name: "Импорт данных" }),
  ).toBeVisible();
});
