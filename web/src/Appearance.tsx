import {
  applyPalette,
  contrast,
  keys,
  colorNames,
  sanitize,
  valid,
  type Palette,
  type ColorKey,
} from "./palette";
import { useEffect, useState, type ReactNode } from "react";

import { Segmented } from "./Segmented";
import {
  CalendarDays,
  ClipboardList,
  Users,
  Boxes,
  RefreshCw,
  Monitor,
  Sun,
  Moon,
  Check,
  RotateCcw,
} from "lucide-react";
const themes = [
  ["soft", "Мягкая"],
  ["warm", "Тёплая"],
  ["dark", "Графит"],
  ["system", "Системная"],
] as const;
type Options = {
  colors: Palette;
  theme: (typeof themes)[number][0];
  size: "normal" | "large" | "extra";
  density: "compact" | "regular" | "roomy";
  stripes: boolean;
  contrast: boolean;
  pattern: boolean;
};
const defaults: Options = {
  colors: {},
  theme: "soft",
  size: "normal",
  density: "regular",
  stripes: false,
  contrast: false,
  pattern: false,
};
const key = "bionix.appearance.v1";
// Порог подсказки для близких по светлоте заливок. Выбор пользователя не ограничиваем.
const shiftHintThreshold = 1.5;
/** Разрешаем только известные параметры оформления. Книга и данные сотрудника здесь не хранятся. */
function read(): Options {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? "null");
    if (
      v &&
      themes.some(([id]) => id === v.theme) &&
      ["normal", "large", "extra"].includes(v.size) &&
      ["regular", "compact", "roomy"].includes(v.density)
    )
      return {
        theme: v.theme,
        colors: sanitize(v.colors),
        size: v.size,
        density: v.density,
        stripes: v.stripes === true,
        contrast: v.contrast === true,
        pattern: v.pattern === true,
      };
  } catch {
    return defaults;
  }
  return defaults;
}
/** Переменные на корневом элементе действуют и на формы, которые MUI монтирует вне приложения. */
function apply(v: Options) {
  const root = document.documentElement;
  root.dataset.theme =
    v.theme === "system"
      ? matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "soft"
      : v.theme;
  root.dataset.density = v.density;
  root.dataset.size = v.size;
  root.dataset.stripes = String(v.stripes);
  root.dataset.contrast = String(v.contrast);
  root.dataset.pattern = String(v.pattern);
  const themeColor = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );
  if (themeColor)
    themeColor.content = getComputedStyle(root)
      .getPropertyValue("--page")
      .trim();
  return applyPalette(root, v.colors);
}
const initial = apply(read());
/** Миниатюра использует цвета и размеры рабочей шкалы. Данные примера
 * не зависят от загрузки книги и не меняют текущий план. */
function ScheduleExample() {
  const sample = [
    ["Ст1", 0, 76, 8, 88],
    ["Ст2", 16, 84, 0, 0],
    ["Ст4", 0, 0, 0, 76],
    ["Ст6", 0, 85, 23, 77],
    ["Ст7", 25, 75, 0, 0],
  ] as const;
  return (
    <div
      className="sampleWindow"
      aria-label="Пример плана производства"
      role="img"
    >
      <div className="sampleNav" aria-hidden="true">
        <CalendarDays />
        <ClipboardList />
        <Users />
        <Boxes />
      </div>
      <div className="samplePlan">
        <div className="colorSample">
          <b>План производства</b>
          <span>
            <RefreshCw />
            Пересчитать
          </span>
        </div>
        <div className="sampleAxis">
          <b>Станок</b>
          <div>
            <span>
              <Sun aria-hidden="true" />
              1-я смена
            </span>
          </div>
          <div>
            <span>
              <Moon aria-hidden="true" />
              2-я смена
            </span>
          </div>
        </div>
        <div className="sampleTimes">
          <i />
          {["08:00", "12:00", "16:00", "20:00"].map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        {sample.map(([machine, start, width, lateStart, lateWidth], n) => (
          <div className="sampleLine" key={machine}>
            <b>{machine}</b>
            {[
              [start, width],
              [lateStart, lateWidth],
            ].map(([offset, length], i) => (
              <div key={i}>
                {length > 0 && (
                  <span
                    className={i ? "sampleBar late" : "sampleBar"}
                    style={{ marginLeft: offset + "%", width: length + "%" }}
                  >
                    ORD-{111 + n * 2 + i}
                  </span>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Appearance({
  active,
  training,
}: {
  active: boolean;
  /** Блок обучения передаётся со страницы, чтобы настройки не зависели от пользователя. */
  training?: ReactNode;
}) {
  const [resolved, resolve] = useState(initial);
  const [invalid, report] = useState<Partial<Record<ColorKey, string>>>({});
  const hasError = Object.keys(invalid).length > 0;
  const [confirmed, confirm] = useState(false);
  const [saved, save] = useState(read);
  const [draft, set] = useState<Options>();
  const [error, warn] = useState(false);
  const value = draft ?? saved;
  useEffect(() => {
    const query = matchMedia("(prefers-color-scheme: dark)");
    const refresh = () => resolve(apply(value));
    refresh();
    query.addEventListener("change", refresh);
    return () => query.removeEventListener("change", refresh);
  }, [value, saved]);
  useEffect(
    () => () => {
      apply(saved);
    },
    [saved],
  );
  const cancel = () => {
    set(undefined);
    report({});
    warn(false);
  };
  const change = (v: Partial<Options>) => {
    warn(false);
    confirm(false);
    set({ ...value, ...v });
  };
  useEffect(() => {
    if (!active) {
      report({});
      set(undefined);
      confirm(false);
      warn(false);
    }
  }, [active]);
  if (!active) return null;
  return (
    <section className="preferences" aria-labelledby="pref-title">
      <div className="prefHeading">
        <div>
          <h1 id="pref-title">Настройки</h1>
          <div className="prefStatus" role="status">
            {error
              ? "Не удалось сохранить. Проверьте настройки браузера"
              : confirmed
                ? "Настройки сохранены"
                : draft || hasError
                  ? "Изменения не сохранены"
                  : "Оформление рабочего места в этом браузере"}
          </div>
        </div>
        <div className="prefButtons">
          <button
            className="link"
            onClick={() => {
              report({});
              change(defaults);
            }}
          >
            <RotateCcw />
            Сбросить
          </button>
          <button
            onClick={() => {
              cancel();
              confirm(false);
            }}
          >
            Отмена
          </button>
          <button
            className="primary"
            disabled={hasError}
            onClick={() => {
              try {
                localStorage.setItem(key, JSON.stringify(value));
                save(value);
                cancel();
                warn(false);
                confirm(true);
              } catch {
                warn(true);
              }
            }}
          >
            Применить
          </button>
        </div>
      </div>
      <div className="preferencesGrid">
        <div className="prefBody">
          <fieldset>
            <legend>Цветовая тема</legend>
            <div className="palette">
              {themes.map(([id, label]) => (
                <button
                  key={id}
                  data-swatch={id}
                  aria-pressed={value.theme === id}
                  onClick={() => change({ theme: id })}
                >
                  <i className="themeWindow" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </i>
                  <span>
                    {label}
                    {value.theme === id && <Check aria-hidden="true" />}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Текст и плотность</legend>
            <div className="optionRow">
              <span>Размер текста</span>
              <Segmented value={value.size}>
                {(["normal", "large", "extra"] as const).map((id, j) => (
                  <button
                    key={id}
                    aria-pressed={value.size === id}
                    onClick={() => change({ size: id })}
                  >
                    {[100, 110, 120][j]}%
                  </button>
                ))}
              </Segmented>
            </div>
            <div className="optionRow">
              <span>Плотность</span>
              <Segmented value={value.density}>
                {(["compact", "regular", "roomy"] as const).map((id, j) => (
                  <button
                    key={id}
                    aria-pressed={value.density === id}
                    onClick={() => change({ density: id })}
                  >
                    {["Плотные", "Обычные", "Свободные"][j]}
                  </button>
                ))}
              </Segmented>
            </div>
          </fieldset>
          <h2>Таблицы и график</h2>
          {(
            [
              ["stripes", "Чередовать фон строк"],
              ["contrast", "Усилить границы и подписи"],
              ["pattern", "Штриховка второй смены"],
            ] as const
          ).map(([k, label]) => (
            <label key={k}>
              {label}
              <input
                type="checkbox"
                checked={value[k]}
                onChange={(e) => change({ [k]: e.target.checked })}
              />
            </label>
          ))}
        </div>
        <div className="example">
          <h2>
            <Monitor aria-hidden="true" />
            Пример графика
          </h2>
          <ScheduleExample />
          <div className="colorTitle">
            <h2>Свои цвета</h2>
            <small>Для всех тем</small>
          </div>
          <div className="colorFields">
            {keys.map((k) => {
              const name = colorNames[k];
              const update = (raw: string, reset = false) => {
                const hex = raw.startsWith("#") ? raw : "#" + raw;
                confirm(false);
                if (!reset && !valid(hex)) {
                  report({ ...invalid, [k]: raw });
                  return;
                }
                const rest = { ...invalid };
                delete rest[k];
                report(rest);
                change({
                  colors: {
                    ...value.colors,
                    [k]: raw ? hex.toLowerCase() : undefined,
                  },
                });
              };
              return (
                <div key={k} className="colorField">
                  <label htmlFor={"shade-" + k}>{name}</label>
                  <div>
                    <input
                      id={"shade-" + k}
                      type="color"
                      value={resolved[k]}
                      onChange={(e) => update(e.target.value)}
                    />
                    <input
                      type="text"
                      spellCheck={false}
                      aria-label={"HEX: " + name}
                      maxLength={7}
                      aria-invalid={invalid[k] !== undefined}
                      value={invalid[k] ?? resolved[k].toUpperCase()}
                      onChange={(e) => update(e.target.value.trim())}
                      onFocus={(e) => e.target.select()}
                    />
                    <button
                      title={"Вернуть цвет темы: " + name}
                      aria-label={"Вернуть цвет темы: " + name}
                      disabled={!value.colors[k] && invalid[k] === undefined}
                      onClick={() => update("", true)}
                    >
                      <RotateCcw />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          {!hasError &&
            contrast(resolved.first, resolved.second) < shiftHintThreshold && (
              <div className="shiftHint" role="status">
                <span>
                  Цвета смен близки по яркости. Штриховка помогает различать их
                  на графике.
                </span>
                <button
                  type="button"
                  className="link"
                  onClick={() =>
                    change({
                      colors: {
                        ...value.colors,
                        first: undefined,
                        second: undefined,
                      },
                    })
                  }
                >
                  <RotateCcw /> Вернуть цвета смен
                </button>
              </div>
            )}
          {hasError && (
            <p role="alert">
              Укажите шесть цифр или букв от A до F, например #3075BA.
            </p>
          )}
        </div>
      </div>
      {training}
    </section>
  );
}
