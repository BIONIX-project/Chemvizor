import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";
const vite = await createServer({
  server: {
    host: "127.0.0.1",
    port: 5186,
    strictPort: true,
    proxy: { "/api": "http://127.0.0.1:8186" },
  },
});
await vite.listen();
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage();
  page.setDefaultTimeout(9000);
  page.on("pageerror", (e) => console.error(e.message));
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  try {
    await page.goto(process.env.APP_ORIGIN + "/schedule");
    await page.getByLabel("Логин").fill("planner");
    await page
      .getByLabel("Пароль", { exact: true })
      .fill(process.env.TEST_PASSWORD);
    await click("Войти");
    await page.locator("[type=file]").setInputFiles("../BIONIX-demo.xlsx");
    await click("Загрузить книгу");
    await click("План производства");
    await expect(page.getByText("Демо-режим")).toHaveCount(0);
    const preview = page.waitForResponse((r) =>
      r.url().endsWith("/plans/preview"),
    );
    await click("Пересчитать");
    const { result } = await (await preview).json();
    console.log(result.status, result.jobs.length, result.conflicts.length);
    await expect(page.locator(".batch").first()).toBeVisible();
    const pinned = page.locator('.batch[aria-label*="Закреплено"]');
    await page.locator(".batch").first().click({ button: "right" });
    await page.getByRole("menuitem").click();
    await expect(pinned).toHaveCount(1);
    await page.keyboard.press("Control+z");
    await expect(pinned).toHaveCount(0);
    await page.keyboard.press("Control+y");
    await expect(pinned).toHaveCount(1);
    await click("Сохранить");
    if (result.status === "partial")
      await page.getByRole("dialog").getByRole("checkbox").check();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Сохранить" })
      .click();
    await expect(page.getByText("Excel v1")).toBeVisible();
    await page.reload();
    await expect(pinned).toHaveCount(1);
    await expect(page.locator(".batch").first()).toBeVisible();
    const download = page.waitForEvent("download");
    await click("Excel v1");
    expect(await (await download).failure()).toBeNull();
    await click("Выйти");
    await expect(page.getByLabel("Логин")).toBeVisible();
    console.log("LIVE PASS");
  } catch (e) {
    console.error((await page.locator("body").innerText()).slice(0, 500));
    throw e;
  }
} finally {
  await browser?.close();
  await vite.close();
}
