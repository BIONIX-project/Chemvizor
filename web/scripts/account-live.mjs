import { expect } from "@playwright/test";
import { execFileSync } from "node:child_process";

/** Передаём временный ключ генератору только через stdin. В журнале только исходы этапов. */
function current(secret) {
  return execFileSync(
    process.env.TEST_PYTHON,
    ["-c", "import sys,pyotp;print(pyotp.TOTP(sys.stdin.read()).now())"],
    { input: secret, encoding: "utf8" },
  ).trim();
}

export async function checkAccount(browser, page) {
  const button = (p, name) => p.getByRole("button", { name, exact: true });
  const click = (name) => button(page, name).click();
  const password = process.env.TEST_PASSWORD;
  await click("Безопасность");
  await click("Выгрузки Excel");
  await expect(
    page.getByText("План v1 · planner", { exact: true }),
  ).toBeVisible();
  console.log("EXPORT HISTORY PASS");
  await click("Защита");
  await page.getByLabel("Текущий пароль").fill(password);
  await click("Подключить TOTP");
  const secret = await page.locator(".accountSecret").innerText();
  await page.getByLabel("Код из приложения").fill(current(secret));
  await click("Подтвердить код");
  const codes = page.locator(".accountCodes code");
  await expect(codes).toHaveCount(5);
  const recovery = await codes.first().innerText();
  await click("Коды сохранены");
  await button(page.locator("dialog.accountPanel"), "Закрыть").click();
  console.log("TOTP ENROLL PASS");
  await click("Заказы");
  await click("Новый заказ");
  const draft = page.locator('input[name="id"]');
  await draft.fill("TEST-UNSAVED");
  const overlay = page.locator("dialog.locked");
  await expect(overlay).toBeVisible({ timeout: 75000 });
  await page.keyboard.press("Escape");
  await expect(overlay).toBeVisible();
  const blocked = await page.request.get(
    process.env.APP_ORIGIN + "/api/v1/imports",
  );
  expect(blocked.status()).toBe(423);
  await overlay.getByLabel("Текущий пароль").fill(password);
  await overlay.getByLabel("Код входа или резервный код").fill(recovery);
  await click("Разблокировать");
  await expect(overlay).toHaveCount(0);
  await expect(draft).toHaveValue("TEST-UNSAVED");
  await page.keyboard.press("Escape");
  console.log("IDLE LOCK + RECOVERY + DRAFT PASS");
  const other = await browser.newPage({
    viewport: { width: 1280, height: 840 },
  });
  try {
    other.setDefaultTimeout(9000);
    await other.goto(process.env.APP_ORIGIN + "/login");
    await other.getByLabel("Логин").fill("planner");
    await other.getByLabel("Пароль", { exact: true }).fill(password);
    await button(other, "Войти").click();
    await other.getByLabel("Код входа или резервный код").fill(current(secret));
    await button(other, "Войти").click();
    await expect(button(other, "Безопасность")).toBeVisible();
    console.log("TOTP LOGIN PASS");
    await click("Безопасность");
    await click("Сессии");
    page.once("dialog", (dialog) => dialog.accept());
    await click("Завершить");
    await expect(button(page, "Завершить")).toHaveCount(0);
    expect(
      (
        await other.request.get(process.env.APP_ORIGIN + "/api/v1/auth/me")
      ).status(),
    ).toBe(401);
    await expect(other.getByLabel("Логин")).toBeVisible({ timeout: 18000 });
    console.log("REMOTE REVOKE PASS");
    await button(page.locator("dialog.accountPanel"), "Закрыть").click();
    await click("План производства");
  } finally {
    await other.close();
  }
}
