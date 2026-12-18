import { test, expect } from "@playwright/test";

test("Движение линии, остановка и вход в демонстрационный план", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/login");
  const button = (name) => page.getByRole("button", { name, exact: true });
  const canvas = page.locator(".lineStage canvas");
  await expect(button("Приостановить анимацию")).toBeVisible();
  const frame = () =>
    canvas.screenshot({
      mask: [page.locator(".playControl")],
      animations: "disabled",
    });
  const initial = await frame();
  await expect.poll(async () => initial.equals(await frame())).toBe(false);
  await button("Приостановить анимацию").click();
  await expect(button("Включить анимацию")).toBeVisible();
  const still = await frame();
  expect(still.equals(await frame())).toBe(true);
  await button("Планировщик").click();
  await expect(page.getByLabel("Логин")).toHaveValue("planner");
  await button("Просмотр").click();
  await button("Войти").click();
  await expect(page).toHaveURL(/schedule$/);
  await expect(page.locator(".timeline")).toBeVisible();
  await expect(button("Пересчитать")).toHaveCount(0);
  await expect(canvas).toHaveCount(0);
});
test("Вход без WebGL на телефоне", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/login");
  await expect
    .poll(() => page.locator(".lineStage img").evaluate((e) => e.naturalWidth))
    .toBeGreaterThan(300);
  await expect(page.getByRole("button", { name: "Войти" })).toBeInViewport();
  await page.getByLabel("Логин").fill("planner");
  await page.getByLabel("Логин").press("Enter");
  await expect(page.locator(".timeline")).toBeVisible();
});
test("Пароль скрывается при отправке, форма доступна без 3D-модуля", async ({
  page,
}) => {
  await page.route("**/machineScene.ts*", (route) => route.abort());
  await page.route("**/api/v1/auth/*", (route) =>
    route.fulfill({ status: 401, json: { error: { message: "Отказ" } } }),
  );
  await page.goto("http://127.0.0.1:5178/login");
  await expect(page.getByLabel("Логин")).toBeVisible();
  await expect(page.locator(".sceneNav")).toHaveCount(0);
  await page.getByLabel("Логин").fill("test");
  const password = page.getByLabel("Пароль", { exact: true });
  await password.fill("fixture");
  await expect(password).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Показать пароль" }).click();
  await expect(password).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Войти" }).click();
  await expect(password).toHaveAttribute("type", "password");
  await expect(page.getByRole("alert")).toHaveText("Неверный логин или пароль");
});
