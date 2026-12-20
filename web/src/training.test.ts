import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  normalizeTrainingState,
  requestTraining,
  saveTraining,
  subscribeTraining,
  trainingAutostartAllowed,
  trainingAutostartKey,
  trainingIntent,
  trainingKey,
  trainingPercent,
  trainingState,
  trainingStatusText,
  trainingStepCount,
  trainingSteps,
  type TrainingState,
} from "./training";

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, String(value));
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
    clear: () => data.clear(),
    dump: () => Object.fromEntries(data),
  };
}

let storage: ReturnType<typeof memoryStorage>;

beforeEach(() => {
  storage = memoryStorage();
  vi.stubGlobal("localStorage", storage);
  vi.stubGlobal("window", { location: { search: "" } });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("данные обучения", () => {
  it("содержит 10 шагов с уникальными идентификаторами и известными разделами", () => {
    expect(trainingSteps).toHaveLength(10);
    expect(trainingStepCount).toBe(10);
    expect(new Set(trainingSteps.map((step) => step.id)).size).toBe(10);
    expect(trainingSteps.every((step) => step.title && step.text)).toBe(true);
  });
});

describe("нормализация состояния", () => {
  it("возвращает пустое состояние для мусора", () => {
    expect(normalizeTrainingState(null)).toEqual({
      version: 1,
      step: 0,
      status: "new",
      hidden: false,
      updatedAt: "",
    });
    expect(normalizeTrainingState("oops")).toMatchObject({
      step: 0,
      status: "new",
    });
  });

  it("ограничивает шаг, проверяет статус и скрытие", () => {
    expect(
      normalizeTrainingState({
        step: 999,
        status: "progress",
        hidden: true,
        updatedAt: "2026-12-20T10:00:00.000Z",
      }),
    ).toEqual({
      version: 1,
      step: 9,
      status: "progress",
      hidden: true,
      updatedAt: "2026-12-20T10:00:00.000Z",
    });
    expect(normalizeTrainingState({ step: -5, status: "unknown" })).toMatchObject({
      step: 0,
      status: "new",
    });
    expect(normalizeTrainingState({ step: 3.9, status: "done" })).toMatchObject({
      step: 3,
      status: "done",
    });
  });
});

describe("хранение по пользователю", () => {
  it("ключ зависит от пользователя и версии", () => {
    expect(trainingKey("user-1")).toBe("bionix.onboarding.v2:user-1");
    expect(trainingKey("user-1")).not.toBe(trainingKey("user-2"));
  });

  it("читает повреждённое значение как новое обучение", () => {
    storage.setItem(trainingKey("broken"), "{not json");
    expect(trainingState("broken").status).toBe("new");
  });

  it("переносит прогресс старой версии", () => {
    storage.setItem(
      "bionix.onboarding.v1:legacy",
      JSON.stringify({ step: 4, done: false, disabled: false }),
    );
    expect(trainingState("legacy")).toMatchObject({
      step: 4,
      status: "progress",
      hidden: false,
    });
  });

  it("сохраняет шаг, уведомляет подписчиков и пишет в localStorage", () => {
    const listener = vi.fn();
    const stop = subscribeTraining(listener);
    const next = saveTraining("saver", { step: 2, status: "progress" });
    expect(next.step).toBe(2);
    expect(next.status).toBe("progress");
    expect(listener).toHaveBeenCalledTimes(1);
    expect(JSON.parse(storage.getItem(trainingKey("saver"))!)).toMatchObject({
      step: 2,
      status: "progress",
    });
    expect(trainingState("saver")).toBe(next);
    stop();
    saveTraining("saver", { step: 3 });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("не даёт увести шаг за пределы списка", () => {
    expect(saveTraining("clamp", { step: 99, status: "progress" }).step).toBe(
      trainingStepCount - 1,
    );
    expect(saveTraining("clamp", { step: -3 }).step).toBe(0);
  });

  it("различает состояния в подписи и проценте", () => {
    const base: TrainingState = {
      version: 1,
      step: 0,
      status: "new",
      hidden: false,
      updatedAt: "",
    };
    expect(trainingPercent(base)).toBe(0);
    expect(trainingStatusText(base)).toBe("Ещё не начато");
    expect(trainingPercent({ ...base, step: 4, status: "progress" })).toBe(50);
    expect(trainingStatusText({ ...base, step: 4, status: "progress" })).toBe(
      "Остановились на шаге 5 из 10",
    );
    expect(trainingPercent({ ...base, step: 9, status: "done" })).toBe(100);
    expect(trainingStatusText({ ...base, step: 9, status: "done" })).toBe(
      "Пройдено",
    );
    expect(trainingStatusText({ ...base, status: "skipped" })).toBe("Пропущено");
    expect(
      trainingStatusText({ ...base, step: 2, status: "skipped" }),
    ).toBe("Пропущено на шаге 3 из 10");
  });
});

describe("автозапуск и запросы", () => {
  it("отключается флагом в localStorage или параметром адреса", () => {
    expect(trainingAutostartAllowed()).toBe(true);
    storage.setItem(trainingAutostartKey, "off");
    expect(trainingAutostartAllowed()).toBe(false);
    storage.removeItem(trainingAutostartKey);
    vi.stubGlobal("window", { location: { search: "?training=off" } });
    expect(trainingAutostartAllowed()).toBe(false);
  });

  it("не ломается без доступа к localStorage", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
    });
    expect(trainingAutostartAllowed()).toBe(true);
    expect(saveTraining("private", { step: 1, status: "progress" }).step).toBe(1);
  });

  it("передаёт намерение открыть или перезапустить обучение", () => {
    const before = trainingIntent()?.nonce ?? 0;
    requestTraining("restart");
    expect(trainingIntent()).toMatchObject({ kind: "restart" });
    expect(trainingIntent()!.nonce).toBeGreaterThan(before);
    requestTraining("open");
    expect(trainingIntent()).toMatchObject({ kind: "open" });
  });
});
