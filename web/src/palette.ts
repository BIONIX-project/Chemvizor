export const colorNames = {
  first: "Первая смена",
  second: "Вторая смена",
  tab: "Активная вкладка",
  action: "Основной акцент",
};
export type ColorKey = keyof typeof colorNames;
export const keys = Object.keys(colorNames) as ColorKey[];
export type Palette = Partial<Record<ColorKey, string>>;
export const valid = (v: unknown): v is string =>
  typeof v === "string" && /^#[a-f0-9]{6}$/i.test(v);
export function sanitize(input?: Palette): Palette {
  const result: Palette = {};
  for (const key of keys) if (valid(input?.[key])) result[key] = input[key];
  return result;
}
function rgb(hex: string) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}
/** Относительная яркость sRGB с поправкой для расчёта отношения контрастности. */
function light(hex: string) {
  return rgb(hex).reduce((sum, n, i) => {
    const v = n / 255;
    return (
      sum +
      [0.2126, 0.7152, 0.0722][i] *
        (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    );
  }, 0.05);
}
export function contrast(a: string, b: string) {
  const ratio = light(a) / light(b);
  return Math.max(ratio, 1 / ratio);
}
export function labelFor(bg: string) {
  if (contrast(bg, "#172336") >= 4.5) return "#172336";
  return contrast(bg, "#ffffff") >= 4.5 ? "#ffffff" : "#000000";
}
/** Сохраняет выбранный фон. Для ссылок и рамок подбирает близкий оттенок, различимый на поверхности темы. */
function readable(hex: string, surface: string) {
  const target = light(surface) > 0.23 ? 0 : 255;
  for (let step = 0; step <= 20; step++) {
    const candidate =
      "#" +
      rgb(hex)
        .map((n) =>
          Math.round(n + ((target - n) * step) / 20)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("");
    if (contrast(candidate, surface) >= 5.5) return candidate;
  }
  return labelFor(surface);
}
export function applyPalette(root: HTMLElement, colors: Palette) {
  const css = root.style;
  const set = (name: string, value?: string) =>
    value
      ? css.setProperty("--" + name, value)
      : css.removeProperty("--" + name);
  const style = getComputedStyle(root);
  const paper = style.getPropertyValue("--paper").trim();
  for (const k of keys) {
    const bg = colors[k];
    set(k, bg);
    set(k + "-text", bg ? labelFor(bg) : undefined);
    if (k === "first" || k === "second")
      set(k + "-edge", bg ? readable(bg, paper) : undefined);
  }
  const accent = colors.action ? readable(colors.action, paper) : undefined;
  set("blue", accent);
  set("focus", accent);
  const values = {} as Record<ColorKey, string>;
  for (const k of keys) values[k] = style.getPropertyValue("--" + k).trim();
  return values;
}
