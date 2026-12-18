import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
// Проверяем настоящий fetch фронтенда на примерах, которые согласованы с backend.
const examples = JSON.parse(readFileSync(new URL("./http-fixture.json", import.meta.url), "utf8"));
const [request, preview] = examples;
const dataset = {
  dataset_id: "demo",
  filename: "Образец.xlsx",
  latest_version: 0,
  created_at: request.as_of,
  counts: { orders: 1, skus: 1, teams: 1 },
  warnings: [],
};
const plan = {
  ...preview,
  request,
  plan_id: "p1",
  version: 1,
  author: "Тест",
  note: "",
  created_at: request.as_of,
  rules_version: "test",
};
const user = {
  user: { id: "test", login: "Тест", role: "planner" },
  csrf_token: "fixture",
};
test("Сводка новой книги не сообщает об отсутствии замечаний до расчёта", async ({ page }) => {
  let calculations = 0;
  await page.route("**/api/v1/**", async route => {
    const path = new URL(route.request().url()).pathname.slice(7);
    if (path === "/auth/me") return route.fulfill({ json: user });
    if (path === "/imports") return route.fulfill({ json: { items: [dataset] } });
    if (path === "/imports/demo") return route.fulfill({ json: { dataset, inputs: preview.inputs } });
    if (path.startsWith("/plans/preview")) calculations++;
    return route.fulfill({ json: { items: [] } });
  });
  await page.goto("http://127.0.0.1:5178/schedule");
  const summary = page.locator(".planSummary > div").filter({ hasText: "Замечания к плану" });
  await expect(summary).toContainText("не рассчитано");
  await expect(summary.locator("dd")).not.toContainText("0");
  expect(calculations).toBe(0);
});
test("HTTP: конфликт версий, срок, повтор записи, загрузка, выход", async ({
  page,
}) => {
  let attempts = 0,
    latest = false,
    first,
    duplicate,
    logout,
    previewBody;
  await page.route("**/api/v1/**", async (route) => {
    const r = route.request(),
      path = new URL(r.url()).pathname.slice(7);
    const ok = (json) => route.fulfill({ json });
    const err = (status, code) =>
      route.fulfill({
        status,
        json: {
          error: {
            code,
            message: code,
            issues: [],
            current_version: latest ? 1 : null,
            request_id: "r",
          },
        },
      });
    if (path === "/auth/me") return ok(user);
    if (path === "/auth/logout") {
      logout = r;
      return route.fulfill({ status: 204 });
    }
    if (path === "/imports" && r.method() === "POST")
      return route.fulfill({ status: 422, json: examples[4] });
    if (path === "/imports") return ok({ items: [dataset] });
    if (path === "/imports/demo")
      return ok({ dataset, inputs: preview.inputs });
    if (path === "/plans/p1") return ok(plan);
    if (path === "/plans/preview") {
      previewBody = r.postDataJSON();
      return ok({ ...preview, base_version: previewBody.base_version });
    }
    if (path === "/plans" && r.method() === "GET")
      return ok({ items: latest ? [plan] : [] });
    if (path === "/plans") {
      attempts++;
      if (attempts === 1) {
        latest = true;
        return err(409, "VERSION_CONFLICT");
      }
      if (attempts === 2) return err(410, "PREVIEW_EXPIRED");
      if (attempts === 3) {
        first = r;
        return route.abort();
      }
      duplicate = r;
      return route.fulfill({
        status: 201,
        json: { ...plan, version: 2, plan_id: "p2" },
      });
    }
    return err(404, "NOT_FOUND");
  });
  const button = (name) =>
    page.getByRole("button", { name, exact: true }).first();
  const click = (name) => button(name).click();
  const save = async () => {
    await click("Пересчитать");
    await click("Сохранить");
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Сохранить" })
      .click();
  };
  await page.goto("http://127.0.0.1:5178/orders");
  await click("ORD-109");
  await page.locator("[name=comment]").fill("<img src=x onerror=alert(1)>");
  await click("Применить");
  await expect(page.locator("td img")).toHaveCount(0);
  await save();
  await click("Сверить версию");
  await click("Перенести правки без сохранения");
  await save();
  await expect(page.getByRole("alert")).toContainText("PREVIEW_EXPIRED");
  expect(previewBody.base_version).toBe(1);
  expect(previewBody.changes).toHaveLength(1);
  await expect(button("Сохранить")).toBeDisabled();
  await save();
  await click("Повторить сохранение с прежним ключом и заметкой");
  await expect(button("Excel v2")).toBeVisible();
  expect(first.headers()["idempotency-key"]).toBeTruthy();
  expect(first.headers()["idempotency-key"]).toEqual(
    duplicate.headers()["idempotency-key"],
  );
  expect(first.postData()).toBe(duplicate.postData());
  expect(first.headers()["x-csrf-token"]).toBe(user.csrf_token);
  await page.context().setOffline(true);
  await expect(page.getByText(/Нет связи/)).toBeVisible();
  await page.context().setOffline(false);
  await click("Импорт данных");
  await page
    .locator("[type=file]")
    .setInputFiles({
      name: "invalid.xlsx",
      mimeType: "application/octet-stream",
      buffer: Buffer.from("test"),
    });
  await click("Загрузить книгу");
  await expect(
    page.getByRole("cell", { name: "E", exact: true }),
  ).toBeVisible();
  await click("Выйти");
  await expect(page.getByText("Вход в систему")).toBeVisible();
  expect(logout.postData()).toBeNull();
  expect(logout.headers()["x-csrf-token"]).toBe(user.csrf_token);
});

test("доступ и сеанс: 401, 429, 403, повторная авторизация", async ({
  page,
}) => {
  let role = "planner",
    count = 0,
    expired = false;
  await page.route("**/api/v1/**", (r) => {
    const path = new URL(r.request().url()).pathname.slice(7);
    const ok = (json) => r.fulfill({ json });
    const err = (status) =>
      r.fulfill({
        status,
        headers: { "Retry-After": "1" },
        json: { error: { message: "Отказ", code: "FORBIDDEN", issues: [] } },
      });
    if (path === "/auth/me")
      return count < 2 || expired
        ? err(401)
        : ok({ ...user, user: { ...user.user, role } });
    if (path === "/auth/login") return ++count === 1 ? err(429) : ok(user);
    if (path === "/imports") return ok({ items: [dataset] });
    if (path === "/imports/demo")
      return ok({ dataset, inputs: preview.inputs });
    if (path === "/plans") return ok({ items: [plan] });
    if (path === "/plans/p1") return ok(plan);
    if (path === "/plans/preview") {
      role = "viewer";
      return err(403);
    }
    expired = true;
    return err(401);
  });
  await page.goto("http://127.0.0.1:5178/schedule");
  await page.getByLabel("Логин").fill("planner");
  await page.getByLabel("Пароль", { exact: true }).fill("fixture");
  await page.getByText("Войти").click();
  await expect(
    page.getByRole("button", { name: /Повтор через/ }),
  ).toBeDisabled();
  await page.getByText("Войти").click();
  await page.getByText("Пересчитать").click();
  await expect(page.getByText("Просмотр", { exact: true })).toBeVisible();
  await expect(page.getByText("Пересчитать")).toHaveCount(0);
  await page.getByText("Excel v1").click();
  await expect(page.getByText("Вход в систему")).toBeVisible();
  await expect(page.getByText("Загрузка станков")).toHaveCount(0);
});
