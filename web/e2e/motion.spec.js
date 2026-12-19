import { test, expect } from "@playwright/test";

for (const mode of ["no-preference", "reduce"]) {
  test("Верхняя навигация без боковой панели: " + mode, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: mode });
    await page.goto("/");
    await expect(page.locator(".menuToggle")).toHaveCount(0);
    const plan = page.locator('[data-nav="schedule"]');
    const orders = page.locator('[data-nav="orders"]');
    await expect(plan).toBeVisible();
    expect((await orders.boundingBox()).y).toBe((await plan.boundingBox()).y);
    await orders.click();
    await expect(orders).toHaveAttribute("aria-current", "page");
    await expect(page.locator(".orderInspector")).toBeVisible();
    await plan.click();
    await expect(page.locator(".scheduleBoard")).toBeVisible();
  });
  test("Движение графика и переключателей: " + mode, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: mode });
    await page.goto("/");
    const button = (name) => page.getByRole("button", { name, exact: true });
    await page.locator(".batch").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    const motion = mode === "no-preference";
    const indicator = page.locator(".toolbar .switch");
    const duration = await indicator.evaluate(
      (el) => getComputedStyle(el, "::before").transitionDuration,
    );
    expect(duration !== "0s").toBe(motion);
    await button("По датам").click();
    await expect
      .poll(() =>
        indicator.evaluate((el) => {
          const active = el.querySelector("[aria-pressed=true]");
          const style = getComputedStyle(el, "::before");
          return (
            Math.abs(new DOMMatrix(style.transform).m41 - active.offsetLeft) <
              1 && Math.abs(parseFloat(style.width) - active.offsetWidth) < 1
          );
        }),
      )
      .toBe(true);
    await button("День").click();
    const observed = await button("Увеличить масштаб").evaluate(
      async (button) => {
        button.click();
        await new Promise((resolve) => requestAnimationFrame(resolve));
        return document.querySelector(".rail").getAnimations().length;
      },
    );
    expect(observed > 0).toBe(motion);
    await button("Весь день").click();
    await expect(page.locator(".timeZoom output")).toHaveText("1×");
    await expect
      .poll(() =>
        page.locator(".rail").evaluate((el) => el.getAnimations().length),
      )
      .toBe(0);
  });
}
