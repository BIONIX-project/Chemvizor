/** Данные и состояние обучения. Модуль не зависит от React и интерфейса,
 * поэтому шаги можно менять, не трогая диалог. */

export type TrainingPage =
  | "schedule"
  | "orders"
  | "staff"
  | "materials"
  | "imports"
  | "history"
  | "catalog"
  | "settings";

export type TrainingScene =
  | "welcome"
  | "plan"
  | "orders"
  | "create"
  | "check"
  | "staff"
  | "materials"
  | "import"
  | "history"
  | "catalog"
  | "settings"
  | "done";

export type TrainingIcon =
  | "calendar"
  | "orders"
  | "plus"
  | "refresh"
  | "users"
  | "boxes"
  | "upload"
  | "history"
  | "library"
  | "settings"
  | "sparkles"
  | "check";

export type TrainingStep = {
  id: string;
  title: string;
  text: string;
  note?: string;
  page: TrainingPage;
  scene: TrainingScene;
  icon: TrainingIcon;
};

export const trainingSteps: TrainingStep[] = [
  {
    id: "plan",
    title: "Главный экран — план производства",
    text: "Здесь видно, чем заняты станки и когда они освободятся. Строки — станки, по горизонтали — время, цветные полосы — задания.",
    note: "Нажмите на задание, чтобы открыть заказ и посмотреть подробности.",
    page: "schedule",
    scene: "plan",
    icon: "calendar",
  },
  {
    id: "orders",
    title: "Все заказы собраны вместе",
    text: "В разделе «Заказы» — сроки, клиенты и состояние каждой позиции. Поиск и фильтры помогают быстро найти нужный заказ.",
    note: "Поиск ищет по номеру, клиенту и названию товара.",
    page: "orders",
    scene: "orders",
    icon: "orders",
  },
  {
    id: "create",
    title: "Новый заказ добавляется за минуту",
    text: "Нажмите «Новый заказ» в правом верхнем углу. Заполните номер, клиента, количество и срок — форма подскажет, что ещё нужно.",
    note: "Номер заказа должен быть уникальным.",
    page: "orders",
    scene: "create",
    icon: "plus",
  },
  {
    id: "check",
    title: "Сначала проверьте, потом сохраняйте",
    text: "После изменений нажмите «Пересчитать». Кнопка «Что изменится?» покажет последствия до сохранения: выпуск, потребность в людях и проблемы плана.",
    note: "Если появилось замечание, оно подскажет, чего не хватает.",
    page: "schedule",
    scene: "check",
    icon: "refresh",
  },
  {
    id: "staff",
    title: "Люди и смены под контролем",
    text: "В разделе «Персонал» видно, кто работает в смену и хватает ли людей. Здесь же отмечают невыходы и смотрят, кого можно перебросить на другой участок.",
    note: "Невыход лучше отмечать в тот же день.",
    page: "staff",
    scene: "staff",
    icon: "users",
  },
  {
    id: "materials",
    title: "Материалы и остатки",
    text: "Раздел «Материалы» показывает, чего хватает, а чего не хватает для заказов. Остатки можно поправить вручную.",
    note: "Пустое поле означает «неизвестно», а не ноль.",
    page: "materials",
    scene: "materials",
    icon: "boxes",
  },
  {
    id: "import",
    title: "Загрузить книгу Excel",
    text: "В «Импорте данных» выберите книгу с заказами. Программа проверит строки, покажет замечания и поможет построить план.",
    note: "Подойдёт файл XLSX размером до 10 МиБ.",
    page: "imports",
    scene: "import",
    icon: "upload",
  },
  {
    id: "history",
    title: "Можно вернуться к прошлой версии",
    text: "В «Истории версий» хранятся сохранённые планы. Отсюда можно посмотреть изменения, скачать файл или вернуться к прежнему варианту.",
    note: "Скачать можно любую сохранённую версию.",
    page: "history",
    scene: "history",
    icon: "history",
  },
  {
    id: "catalog",
    title: "Справочники — основа расчёта",
    text: "Здесь живут товары, станки, бригады и материалы. Если появилась новая позиция, добавьте её сюда — при следующем расчёте программа её учтёт.",
    note: "Изменения справочника влияют на новые расчёты.",
    page: "catalog",
    scene: "catalog",
    icon: "library",
  },
  {
    id: "settings",
    title: "Настройте приложение под себя",
    text: "В «Настройках» можно выбрать тему, размер текста и плотность. Там же обучение можно пройти заново или отключить.",
    note: "Настройки сохраняются в этом браузере.",
    page: "settings",
    scene: "settings",
    icon: "settings",
  },
];

export const trainingPageLabels: Record<TrainingPage, string> = {
  schedule: "План производства",
  orders: "Заказы",
  staff: "Персонал",
  materials: "Материалы",
  imports: "Импорт данных",
  history: "История версий",
  catalog: "Справочники",
  settings: "Настройки",
};

export const trainingStepCount = trainingSteps.length;

export type TrainingStatus = "new" | "progress" | "done" | "skipped";

export type TrainingState = {
  version: 1;
  step: number;
  status: TrainingStatus;
  hidden: boolean;
  updatedAt: string;
};

const version = 1;
const statuses: TrainingStatus[] = ["new", "progress", "done", "skipped"];
const prefix = "bionix.onboarding.v2:";
const legacyPrefix = "bionix.onboarding.v1:";
/** Общий выключатель автозапуска для тестов, киосков и автоматизации. */
export const trainingAutostartKey = "bionix.onboarding.autostart";

const empty = (): TrainingState => ({
  version,
  step: 0,
  status: "new",
  hidden: false,
  updatedAt: "",
});

/** Приводим сохранённое значение к известному виду. Чужой JSON не ломает тур. */
export function normalizeTrainingState(value: unknown): TrainingState {
  if (!value || typeof value !== "object") return empty();
  const raw = value as Record<string, unknown>;
  const step = Number(raw.step);
  const status = statuses.includes(raw.status as TrainingStatus)
    ? (raw.status as TrainingStatus)
    : "new";
  return {
    version,
    step: Number.isFinite(step)
      ? Math.min(trainingStepCount - 1, Math.max(0, Math.trunc(step)))
      : 0,
    status,
    hidden: raw.hidden === true,
    updatedAt:
      typeof raw.updatedAt === "string" ? raw.updatedAt.slice(0, 40) : "",
  };
}

export function trainingKey(userId: string) {
  return prefix + userId;
}

function legacyKey(userId: string) {
  return legacyPrefix + userId;
}

/** Старая версия хранила только «шаг», «готово» и «не показывать».
 * Переносим её, чтобы люди не проходили обучение с нуля. */
function readLegacy(userId: string): TrainingState | undefined {
  try {
    const raw = localStorage.getItem(legacyKey(userId));
    if (!raw) return undefined;
    const value = JSON.parse(raw) as {
      step?: unknown;
      done?: unknown;
      disabled?: unknown;
    };
    const step = Number(value?.step);
    return normalizeTrainingState({
      step: Number.isFinite(step) ? step : 0,
      status: value?.done === true ? "done" : "progress",
      hidden: value?.disabled === true,
    });
  } catch {
    return undefined;
  }
}

const cache = new Map<string, TrainingState>();
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeTraining(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Один объект на пользователя: useSyncExternalStore сравнивает ссылки. */
export function trainingState(userId: string): TrainingState {
  const key = trainingKey(userId);
  const known = cache.get(key);
  if (known) return known;
  let state = empty();
  try {
    const raw = localStorage.getItem(key);
    state = raw ? normalizeTrainingState(JSON.parse(raw)) : (readLegacy(userId) ?? empty());
  } catch {
    state = empty();
  }
  cache.set(key, state);
  return state;
}

export function saveTraining(
  userId: string,
  patch: Partial<Omit<TrainingState, "version">>,
): TrainingState {
  const next = normalizeTrainingState({
    ...trainingState(userId),
    ...patch,
    updatedAt: new Date().toISOString(),
  });
  cache.set(trainingKey(userId), next);
  try {
    localStorage.setItem(trainingKey(userId), JSON.stringify(next));
  } catch {
    /* Приватный режим: обучение работает до перезагрузки страницы. */
  }
  emit();
  return next;
}

export function trainingPercent(state: TrainingState) {
  if (state.status === "done") return 100;
  if (state.status === "new") return 0;
  return Math.round(((state.step + 1) / trainingStepCount) * 100);
}

export function trainingStatusText(state: TrainingState) {
  switch (state.status) {
    case "progress":
      return `Остановились на шаге ${state.step + 1} из ${trainingStepCount}`;
    case "done":
      return "Пройдено";
    case "skipped":
      return state.step === 0
        ? "Пропущено"
        : `Пропущено на шаге ${state.step + 1} из ${trainingStepCount}`;
    default:
      return "Ещё не начато";
  }
}

export function trainingAutostartAllowed() {
  try {
    const query = new URLSearchParams(window.location.search);
    if (query.get("training") === "off") return false;
    return localStorage.getItem(trainingAutostartKey) !== "off";
  } catch {
    return true;
  }
}

export type TrainingIntentKind = "open" | "resume" | "restart";

export type TrainingIntent = {
  kind: TrainingIntentKind;
  nonce: number;
};

let intent: TrainingIntent | undefined;
let nonce = 0;

/** Просьба открыть обучение из настроек или другого места. */
export function requestTraining(kind: TrainingIntentKind) {
  intent = { kind, nonce: ++nonce };
  emit();
}

export function trainingIntent() {
  return intent;
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (
      !event.key ||
      (!event.key.startsWith(prefix) && !event.key.startsWith(legacyPrefix))
    )
      return;
    cache.delete(event.key);
    emit();
  });
}
