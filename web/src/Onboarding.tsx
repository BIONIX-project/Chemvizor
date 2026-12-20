import { Practice } from "./Practice";
import type { User } from "./api";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Boxes,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardList,
  FileSpreadsheet,
  FileUp,
  History,
  Library,
  Lightbulb,
  Plus,
  RefreshCw,
  RotateCcw,
  Settings2,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  requestTraining,
  saveTraining,
  subscribeTraining,
  trainingAutostartAllowed,
  trainingIntent,
  trainingPageLabels,
  trainingPercent,
  trainingState,
  trainingStatusText,
  trainingStepCount,
  trainingSteps,
  type TrainingIcon,
  type TrainingScene,
  type TrainingState,
  type TrainingStep,
} from "./training";
import "./onboarding.css";

const icons: Record<TrainingIcon, typeof CalendarDays> = {
  calendar: CalendarDays,
  orders: ClipboardList,
  plus: Plus,
  refresh: RefreshCw,
  users: Users,
  boxes: Boxes,
  upload: FileUp,
  history: History,
  library: Library,
  settings: Settings2,
  sparkles: Sparkles,
  check: CheckCircle2,
};

type Screen = "practice" | "welcome" | "steps" | "final";

function delay(index: number) {
  return { "--i": index } as CSSProperties;
}

function PlanScene() {
  const rows = [
    { name: "Ст1", bars: [[2, 26, "first"], [32, 22, "second"], [58, 30, "first"]] },
    { name: "Ст2", bars: [[10, 38, "first"], [52, 18, "first"]] },
    { name: "Ст4", bars: [[0, 22, "second"], [28, 44, "first"]] },
    { name: "Ст6", bars: [[16, 30, "first"], [50, 26, "second"]] },
  ] as const;
  return (
    <div className="scene scenePlan">
      <div className="sceneAxis">
        <span>Станок</span>
        <span>Пн</span>
        <span>Вт</span>
        <span>Ср</span>
        <span>Чт</span>
        <span>Пт</span>
      </div>
      {rows.map((row, index) => (
        <div className="scenePlanRow" key={row.name} style={delay(index)}>
          <span className="sceneName">{row.name}</span>
          <div className="sceneTrack">
            {row.bars.map(([left, width, tone], bar) => (
              <i
                className="sceneBar"
                data-tone={tone}
                key={bar}
                style={{ left: left + "%", width: width + "%" }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function OrdersScene() {
  const orders = [
    ["ORD-118", "Север", "В работе", "work"],
    ["ORD-121", "Восток", "Готов", "done"],
    ["ORD-124", "Юг", "Риск", "warn"],
  ] as const;
  return (
    <div className="scene sceneOrders">
      <div className="sceneToolbar">
        <span className="sceneSearch">Поиск по заказам</span>
        <span className="sceneAdd">+ Заказ</span>
      </div>
      <div className="sceneTable">
        {orders.map(([id, client, status, tone], index) => (
          <div className="sceneOrder" key={id} style={delay(index)}>
            <b>{id}</b>
            <span>{client}</span>
            <i className="sceneChip" data-tone={tone}>
              {status}
            </i>
          </div>
        ))}
      </div>
    </div>
  );
}

function CreateScene() {
  return (
    <div className="scene sceneForm">
      <div className="sceneField">
        <span>Номер заказа</span>
        <b>ORD-1250</b>
      </div>
      <div className="sceneField">
        <span>Клиент</span>
        <b>Север</b>
      </div>
      <div className="sceneFormRow">
        <div className="sceneField">
          <span>Количество</span>
          <b>1 200 шт.</b>
        </div>
        <div className="sceneField">
          <span>Срок</span>
          <b>24 мая</b>
        </div>
      </div>
      <span className="sceneCta">Применить и пересчитать</span>
    </div>
  );
}

function CheckScene() {
  return (
    <div className="scene sceneCheck">
      <b className="sceneCheckTitle">Что изменится?</b>
      <div className="sceneCompare">
        <span>Было</span>
        <div className="sceneTrack">
          <i className="sceneBar" style={{ left: 0, width: "56%" }} />
        </div>
        <span>Стало</span>
        <div className="sceneTrack">
          <i className="sceneBar" data-tone="done" style={{ left: 0, width: "84%" }} />
        </div>
      </div>
      <div className="sceneOk">
        <CheckCircle2 />
        План стал ровнее
      </div>
    </div>
  );
}

function StaffScene() {
  const teams = [
    ["А", "Бригада А", "1 смена · 8 человек", "В смене", "done"],
    ["Б", "Бригада Б", "2 смена · 7 человек", "Нужен человек", "warn"],
    ["В", "Бригада В", "1 смена · 9 человек", "В смене", "done"],
  ] as const;
  return (
    <div className="scene sceneStaff">
      {teams.map(([letter, name, info, status, tone], index) => (
        <div className="sceneTeam" key={name} style={delay(index)}>
          <span className="sceneAvatar">{letter}</span>
          <div>
            <b>{name}</b>
            <small>{info}</small>
          </div>
          <i className="sceneChip" data-tone={tone}>
            {status}
          </i>
        </div>
      ))}
    </div>
  );
}

function MaterialsScene() {
  const stock = [
    ["Картон", 72, "72%", "first"],
    ["Плёнка", 38, "38%", "warn"],
    ["Краска", 86, "86%", "done"],
  ] as const;
  return (
    <div className="scene sceneStock">
      {stock.map(([name, width, value, tone], index) => (
        <div className="sceneStockRow" key={name} style={delay(index)}>
          <span>{name}</span>
          <div className="sceneTrack">
            <i className="sceneBar" data-tone={tone} style={{ left: 0, width: width + "%" }} />
          </div>
          <b>{value}</b>
        </div>
      ))}
      <div className="sceneWarn">
        <span className="sceneWarnDot" />
        Плёнки не хватает на 120 кг
      </div>
    </div>
  );
}

function ImportScene() {
  return (
    <div className="scene sceneImport">
      <div className="sceneFile">
        <FileSpreadsheet />
        <div>
          <b>Заказы_май.xlsx</b>
          <small>2,4 МБ · 128 строк</small>
        </div>
      </div>
      <div className="sceneTrack">
        <i className="sceneBar" data-tone="done" style={{ left: 0, width: "68%" }} />
      </div>
      <span className="sceneCta">Построить план</span>
    </div>
  );
}

function HistoryScene() {
  const versions = [
    ["Версия 3", "сегодня, 10:42", true],
    ["Версия 2", "вчера, 16:18", false],
    ["Версия 1", "12 мая, 09:05", false],
  ] as const;
  return (
    <div className="scene sceneHistory">
      {versions.map(([name, date, current], index) => (
        <div
          className="sceneVersion"
          data-current={current || undefined}
          key={name}
          style={delay(index)}
        >
          <b>{name}</b>
          <small>{date}</small>
        </div>
      ))}
    </div>
  );
}

function CatalogScene() {
  const tiles = [
    ["Товары", "22 позиции"],
    ["Станки", "14 единиц"],
    ["Бригады", "7 команд"],
    ["Материалы", "18 видов"],
  ] as const;
  return (
    <div className="scene sceneCatalog">
      {tiles.map(([name, count], index) => (
        <div className="sceneTile" key={name} style={delay(index)}>
          <b>{name}</b>
          <span>{count}</span>
        </div>
      ))}
    </div>
  );
}

function SettingsScene() {
  return (
    <div className="scene sceneSettings">
      <span className="sceneSettingLabel">Тема</span>
      <div className="sceneThemes">
        <i data-theme="soft" />
        <i data-theme="warm" />
        <i data-theme="dark" />
        <i data-theme="system" />
      </div>
      <span className="sceneSettingLabel">Размер текста</span>
      <div className="sceneSegments">
        <span>100%</span>
        <span data-on>110%</span>
        <span>120%</span>
      </div>
      <div className="sceneToggle">
        <span>Обучение при входе</span>
        <i />
      </div>
    </div>
  );
}

function WelcomeScene() {
  const rows = [
    [6, 40],
    [22, 30],
    [2, 52],
    [34, 26],
  ] as const;
  return (
    <div className="scene sceneWelcome">
      <div className="sceneHello">
        <Sparkles />
        <b>Добро пожаловать</b>
        <span>{trainingStepCount} шагов · около 2 минут</span>
      </div>
      <div className="sceneMiniPlan">
        {rows.map(([left, width], index) => (
          <div className="sceneMiniRow" key={index} style={delay(index)}>
            <span />
            <div className="sceneTrack">
              <i
                className="sceneBar"
                data-tone={index % 3 === 0 ? "second" : "first"}
                style={{ left: left + "%", width: width + "%" }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="scenePills">
        <span>План</span>
        <span>Заказы</span>
        <span>Люди</span>
        <span>Материалы</span>
      </div>
    </div>
  );
}

function DoneScene() {
  return (
    <div className="scene sceneDone">
      <div className="sceneDoneMark">
        <Check />
      </div>
      <b>Всё готово</b>
      <span>
        {trainingStepCount} из {trainingStepCount} шагов
      </span>
      <div className="sceneDoneBars">
        {[10, 18, 12, 24, 16, 22, 14].map((height, index) => (
          <i key={index} style={{ ...delay(index), height: height + "px" }} />
        ))}
      </div>
    </div>
  );
}

const sceneTitles: Record<TrainingScene, string> = {
  welcome: "BIONIX",
  plan: "План производства",
  orders: "Заказы",
  create: "Новый заказ",
  check: "Проверка плана",
  staff: "Персонал",
  materials: "Материалы",
  import: "Импорт данных",
  history: "История версий",
  catalog: "Справочники",
  settings: "Настройки",
  done: "Готово",
};

function Scene({ kind }: { kind: TrainingScene }) {
  const content = (() => {
    switch (kind) {
      case "welcome":
        return <WelcomeScene />;
      case "plan":
        return <PlanScene />;
      case "orders":
        return <OrdersScene />;
      case "create":
        return <CreateScene />;
      case "check":
        return <CheckScene />;
      case "staff":
        return <StaffScene />;
      case "materials":
        return <MaterialsScene />;
      case "import":
        return <ImportScene />;
      case "history":
        return <HistoryScene />;
      case "catalog":
        return <CatalogScene />;
      case "settings":
        return <SettingsScene />;
      case "done":
        return <DoneScene />;
    }
  })();
  return (
    <div className={`trainingScene trainingScene--${kind}`} aria-hidden="true">
      <span className="trainingRing trainingRing--one" />
      <span className="trainingRing trainingRing--two" />
      <span className="trainingGlow" />
      <div className="trainingWindow">
        <div className="trainingWindowBar">
          <span />
          <span />
          <span />
          <b>{sceneTitles[kind]}</b>
        </div>
        <div className="trainingWindowBody">{content}</div>
      </div>
    </div>
  );
}

function Progress({ step }: { step: number }) {
  return (
    <div className="trainingProgressWrap">
      <div
        className="trainingProgress"
        role="progressbar"
        aria-label={`Шаг ${step + 1} из ${trainingStepCount}`}
        aria-valuemin={1}
        aria-valuemax={trainingStepCount}
        aria-valuenow={step + 1}
      >
        {trainingSteps.map((item, index) => (
          <span
            key={item.id}
            data-state={
              index < step ? "done" : index === step ? "current" : "next"
            }
          />
        ))}
      </div>
      <span className="trainingProgressText">
        Шаг {step + 1} из {trainingStepCount}
      </span>
    </div>
  );
}

function StepScreen({
  step,
  heading,
}: {
  step: TrainingStep;
  heading: RefObject<HTMLHeadingElement | null>;
}) {
  return (
    <div className="trainingScreen" key={step.id}>
      <p className="trainingEyebrow">
        Шаг {trainingSteps.indexOf(step) + 1} из {trainingStepCount}
        <span> · {trainingPageLabels[step.page]}</span>
      </p>
      <h2 id="training-title" tabIndex={-1} ref={heading}>
        {step.title}
      </h2>
      <p className="trainingCopy">{step.text}</p>
      {step.note && (
        <div className="trainingNote">
          <Lightbulb aria-hidden="true" />
          <span>{step.note}</span>
        </div>
      )}
    </div>
  );
}

function WelcomeScreen({
  state,
  heading,
  start,
  close,
  closeToApp,
}: {
  state: TrainingState;
  heading: RefObject<HTMLHeadingElement | null>;
  start: (at?: number) => void;
  close: () => void;
  closeToApp: () => void;
}) {
  if (state.status === "progress") {
    return (
      <div className="trainingScreen" key="welcome-progress">
        <p className="trainingEyebrow">Продолжим знакомство</p>
        <h2 id="training-title" tabIndex={-1} ref={heading}>
          Остановились на шаге {state.step + 1}
        </h2>
        <p className="trainingCopy">
          Можно продолжить с этого места или начать с самого начала. Прогресс
          сохраняется в этом браузере.
        </p>
        <div className="trainingActions">
          <button
            type="button"
            className="primary trainingPrimary"
            onClick={() => start(state.step)}
          >
            Продолжить с шага {state.step + 1}
            <ArrowRight aria-hidden="true" />
          </button>
          <button
            type="button"
            className="trainingSecondary"
            onClick={() => start(0)}
          >
            <RotateCcw aria-hidden="true" />
            Начать сначала
          </button>
        </div>
      </div>
    );
  }
  if (state.status === "done") {
    return (
      <div className="trainingScreen" key="welcome-done">
        <p className="trainingEyebrow">Обучение пройдено</p>
        <h2 id="training-title" tabIndex={-1} ref={heading}>
          Вы уже знакомы с приложением
        </h2>
        <p className="trainingCopy">
          Можно пройти обучение ещё раз или сразу перейти к работе. Обучение
          всегда доступно в меню слева.
        </p>
        <div className="trainingActions">
          <button
            type="button"
            className="primary trainingPrimary"
            onClick={() => start(0)}
          >
            <RotateCcw aria-hidden="true" />
            Пройти ещё раз
          </button>
          <button
            type="button"
            className="trainingSecondary"
            onClick={closeToApp}
          >
            Перейти в приложение
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }
  if (state.status === "skipped") {
    return (
      <div className="trainingScreen" key="welcome-skipped">
        <p className="trainingEyebrow">Обучение пропущено</p>
        <h2 id="training-title" tabIndex={-1} ref={heading}>
          Можно вернуться в любой момент
        </h2>
        <p className="trainingCopy">
          Вы пропустили знакомство. Если захотите, пройдите его позже — это
          займёт около двух минут.
        </p>
        <div className="trainingActions">
          <button
            type="button"
            className="primary trainingPrimary"
            onClick={() => start(0)}
          >
            Пройти обучение
            <ArrowRight aria-hidden="true" />
          </button>
          <button type="button" className="trainingSecondary" onClick={close}>
            Закрыть
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="trainingScreen" key="welcome-new">
      <p className="trainingEyebrow">BIONIX · Первое знакомство</p>
      <h2 id="training-title" tabIndex={-1} ref={heading}>
        Здравствуйте! Давайте посмотрим, как всё устроено
      </h2>
      <p className="trainingCopy">
        Это короткое знакомство с приложением. {trainingStepCount} шагов —
        примерно две минуты. Можно пропустить или вернуться позже.
      </p>
      <div className="trainingMeta">
        <span>{trainingStepCount} коротких шагов</span>
        <span>≈ 2 минуты</span>
        <span>Можно пропустить</span>
      </div>
      <div className="trainingActions">
        <button
          type="button"
          className="primary trainingPrimary"
          onClick={() => start(0)}
        >
          Начать обучение
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function FinalScreen({
  heading,
  finish,
  start,
}: {
  heading: RefObject<HTMLHeadingElement | null>;
  finish: () => void;
  start: (at?: number) => void;
}) {
  return (
    <div className="trainingScreen trainingScreen--final" key="final">
      <p className="trainingEyebrow">Обучение завершено</p>
      <h2 id="training-title" tabIndex={-1} ref={heading}>
        Готово! Теперь всё знакомо
      </h2>
      <p className="trainingCopy">
        Вы прошли все шаги и познакомились с основными разделами. Начните с
        плана производства — там видно, чем заняты станки. Если что-то забудется,
        откройте обучение в меню или настройках.
      </p>
      <div className="trainingActions">
        <button
          type="button"
          className="primary trainingPrimary"
          onClick={finish}
        >
          Перейти в приложение
          <ArrowRight aria-hidden="true" />
        </button>
        <button
          type="button"
          className="trainingSecondary"
          onClick={() => start(0)}
        >
          <RotateCcw aria-hidden="true" />
          Пройти ещё раз
        </button>
      </div>
    </div>
  );
}

export function Onboarding({
  session,
  userId,
  page,
  route,
  autoStart = true,
  onOpen,
}: {
  userId: string;
  session: User;
  page: string;
  route: (page: string) => void;
  autoStart?: boolean;
  onOpen?: () => void;
}) {
  const getState = useCallback(() => trainingState(userId), [userId]);
  const state = useSyncExternalStore(subscribeTraining, getState);
  const intent = useSyncExternalStore(subscribeTraining, trainingIntent);
  const [open, setOpen] = useState(false);
  const [screen, setScreen] = useState<Screen>("welcome");
  const dialog = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const autoStarted = useRef(false);
  const handledIntent = useRef(intent?.nonce ?? 0);

  const step = trainingSteps[state.step] ?? trainingSteps[0];
  const last = state.step >= trainingStepCount - 1;
  const scene: TrainingScene =
    screen === "final" || (screen === "welcome" && state.status === "done")
      ? "done"
      : screen === "welcome"
        ? "welcome"
        : step.scene;
  const Icon =
    screen === "final" || (screen === "welcome" && state.status === "done")
      ? CheckCircle2
      : screen === "welcome"
        ? Sparkles
        : icons[step.icon];

  const guiding = open && screen === "steps";
  useLayoutEffect(() => {
    const layer = dialog.current?.parentElement;
    const nav = document.getElementById("navigation");
    const link = nav?.querySelector<HTMLElement>(`[data-nav="${step.page}"]`);
    if (!guiding || !layer || !nav || !link) return;
    const action = document.querySelector<HTMLElement>(`[data-guide="${step.id}"]`);
    /** Если действие скрыто или за экраном, выделяем вход в раздел без смены страницы. */
    const position = () => {
      const box = action?.getBoundingClientRect();
      const direct = box && box.width && box.top >= 6 && box.bottom < innerHeight - 6 &&
        box.left >= 6 && box.right < innerWidth - 6;
      link.toggleAttribute("data-guided", !direct);
      const r = direct ? box : link.getBoundingClientRect();
      const width = Math.min(420, innerWidth - 24);
      const side = r.right + width + 32 <= innerWidth;
      const above = !side && r.top > innerHeight - r.bottom;
      const space = side ? innerHeight : above ? r.top - 20 : innerHeight - r.bottom - 20;
      const height = Math.min(480, space - 24);
      const left = side ? r.right + 20 : Math.max(12, Math.min(innerWidth - width - 12, r.right - width));
      const top = side ? Math.max(12, Math.min(r.top - 24, innerHeight - height - 12))
        : above ? r.top - 20 - height : r.bottom + 20;
      const sizes = {left, top, width, height, x: r.left - 4, y: r.top - 4,
        w: r.width + 8, h: r.height + 8};
      for (const [key, value] of Object.entries(sizes))
        layer.style.setProperty("--guide-" + key, value + "px");
    };
    const previousScroll = nav.scrollTop;
    position();
    if (link.hasAttribute("data-guided")) link.scrollIntoView({block: "nearest", behavior: "instant"});
    position();
    const observer = new ResizeObserver(position);
    for (const node of [nav, link, action]) if (node) observer.observe(node);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
      link.removeAttribute("data-guided");
      nav.scrollTop = previousScroll;
    };
  }, [guiding, step, page]);

  function openTour() {
    setScreen("welcome");
    setOpen(true);
    onOpen?.();
  }

  function start(at = 0) {
    saveTraining(userId, {
      step: Math.min(trainingStepCount - 1, Math.max(0, at)),
      status: "progress",
    });
    setScreen("steps");
    setOpen(true);
  }

  function next() {
    if (screen !== "steps") return;
    if (last) {
      saveTraining(userId, {
        step: trainingStepCount - 1,
        status: "done",
      });
      setScreen("final");
      return;
    }
    saveTraining(userId, { step: state.step + 1, status: "progress" });
  }

  function previous() {
    if (screen !== "steps" || state.step === 0) return;
    saveTraining(userId, { step: state.step - 1, status: "progress" });
  }

  function skip() {
    saveTraining(userId, { step: state.step, status: "skipped" });
    setOpen(false);
  }

  function close() {
    if (screen === "steps") {
      saveTraining(userId, { step: state.step, status: "progress" });
      route(step.page);
    } else if (screen === "final") {
      saveTraining(userId, {
        step: trainingStepCount - 1,
        status: "done",
      });
      route("schedule");
    }
    setOpen(false);
  }

  function finish() {
    saveTraining(userId, {
      step: trainingStepCount - 1,
      status: "done",
    });
    setOpen(false);
    route("schedule");
  }

  function closeToApp() {
    setOpen(false);
    route("schedule");
  }

  function toggleHidden(checked: boolean) {
    saveTraining(userId, { hidden: !checked });
  }

  // Первый запуск. Не мешаем, если человек уже начал работать: любое
  // нажатие или клавиша отменяют автозапуск до следующего входа.
  useEffect(() => {
    if (autoStarted.current) return;
    if (!autoStart || !trainingAutostartAllowed()) {
      autoStarted.current = true;
      return;
    }
    // На странице настроек не перекрываем выбор обучения: покажем тур,
    // когда человек перейдёт к работе.
    if (page === "settings") return;
    const current = trainingState(userId);
    if (
      current.hidden ||
      current.status === "done" ||
      current.status === "skipped"
    ) {
      autoStarted.current = true;
      return;
    }
    // Отмечаем запуск только когда тур действительно открылся или человек
    // успел что-то нажать. Если приложение само перешло в другой раздел
    // (например, на «Импорт» без загруженной книги), отсчёт начнётся заново.
    const timer = window.setTimeout(() => {
      autoStarted.current = true;
      setScreen("welcome");
      setOpen(true);
    }, 850);
    const cancel = () => {
      autoStarted.current = true;
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", cancel, true);
      window.removeEventListener("keydown", cancel, true);
    };
    window.addEventListener("pointerdown", cancel, true);
    window.addEventListener("keydown", cancel, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", cancel, true);
      window.removeEventListener("keydown", cancel, true);
    };
  }, [autoStart, page, userId]);

  // Открытие из настроек или другого места приложения.
  useEffect(() => {
    if (!intent || intent.nonce === handledIntent.current) return;
    handledIntent.current = intent.nonce;
    if (intent.kind === "restart") {
      saveTraining(userId, { step: 0, status: "progress" });
      setScreen("steps");
    } else if (intent.kind === "resume") {
      const current = trainingState(userId);
      saveTraining(userId, {
        step: current.step,
        status: "progress",
      });
      setScreen("steps");
    } else {
      setScreen("welcome");
    }
    setOpen(true);
    onOpen?.();
  }, [intent, onOpen, userId]);

  // Фон становится недоступным, прокрутка страницы останавливается.
  useEffect(() => {
    if (!open) return;
    returnFocus.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const layout = document.querySelector<HTMLElement>(".layout");
    layout?.setAttribute("inert", "");
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      layout?.removeAttribute("inert");
      document.documentElement.style.overflow = previous;
      const target = returnFocus.current;
      if (target && document.contains(target) && !target.closest("[inert]"))
        target.focus();
      else document.getElementById("workspace")?.focus();
    };
  }, [open]);

  // Новый шаг начинается с заголовка: так его прочитает скринридер.
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => heading.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open, screen, state.step]);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    const target = event.target as HTMLElement | null;
    const field =
      target instanceof HTMLElement &&
      (target.matches("input, select, textarea") || target.isContentEditable);
    if (screen === "steps" && !field) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        next();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        previous();
        return;
      }
    }
    if (event.key !== "Tab" || !dialog.current) return;
    const nodes = dialog.current.querySelectorAll<HTMLElement>(
      'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
    );
    if (!nodes.length) return;
    const first = nodes[0];
    const lastNode = nodes[nodes.length - 1];
    const active = document.activeElement;
    const outside = !dialog.current.contains(active);
    if (event.shiftKey && (active === first || active === heading.current || outside)) {
      event.preventDefault();
      lastNode.focus();
    } else if (!event.shiftKey && (active === lastNode || outside)) {
      event.preventDefault();
      first.focus();
    }
  }

  // Слушаем документ, а не только окно обучения: между шагами фокус на миг
  // возвращается к body, и клавиши не должны теряться.
  const keyHandler = useRef(onKeyDown);
  useEffect(() => {
    keyHandler.current = onKeyDown;
  });
  useEffect(() => {
    if (!open) return;
    const listener = (event: KeyboardEvent) => keyHandler.current(event);
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, [open]);

  const announcement = !open
    ? ""
    : screen === "steps"
      ? `Шаг ${state.step + 1} из ${trainingStepCount}: ${step.title}`
      : screen === "final"
        ? "Обучение завершено"
        : "Экран знакомства с приложением";

  return (
    <>
      <button
        type="button"
        className="trainingMenu"
        data-state={state.status}
        aria-label={
          state.status === "progress"
            ? `Обучение: шаг ${state.step + 1} из ${trainingStepCount}`
            : state.status === "done"
              ? "Обучение пройдено. Открыть"
              : "Открыть обучение"
        }
        onClick={openTour}
      >
        <BookOpen aria-hidden="true" />
        <span>Обучение</span>
        {state.status === "progress" && (
          <small>
            {state.step + 1}/{trainingStepCount}
          </small>
        )}
        {state.status === "done" && <small>Готово</small>}
      </button>

      {open &&
        createPortal(
          <div
            className={guiding ? "trainingScrim guided" : "trainingScrim"}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) close();
            }}
          >
            {guiding && <div className="guideRing" aria-hidden="true" />}
            <div
              className={screen === "practice" ? "trainingDialog practiceDialog" : "trainingDialog"}
              role="dialog"
              aria-modal="true"
              aria-labelledby="training-title"
              ref={dialog}
            >
              <div className={`trainingArt trainingArt--${scene}`}>
                <Scene key={`${screen}-${state.step}`} kind={scene} />
                <span className="trainingBadge" aria-hidden="true">
                  <Icon />
                </span>
              </div>

              <div className="trainingPanel">
                <div className="trainingTop">
                  {screen === "welcome" || screen === "final" ? (
                    <button className="trainingSecondary" onClick={() => setScreen("practice")}>
                      Практический тренажёр
                    </button>
                  ) : <span className="trainingBrand">
                    <BookOpen aria-hidden="true" />
                    BIONIX · Обучение
                  </span>}
                  <button
                    type="button"
                    className="trainingClose"
                    onClick={close}
                    aria-label="Закрыть обучение"
                  >
                    <X aria-hidden="true" />
                  </button>
                </div>

                {screen === "steps" && <Progress step={state.step} />}

                <div className="trainingBody">
                  {screen === "practice" && <Practice session={session} heading={heading} exit={() => setOpen(false)} />}
                  {screen === "welcome" && (
                    <WelcomeScreen
                      state={state}
                      heading={heading}
                      start={start}
                      close={close}
                      closeToApp={closeToApp}
                    />
                  )}
                  {screen === "steps" && (
                    <StepScreen step={step} heading={heading} />
                  )}
                  {screen === "final" && (
                    <FinalScreen
                      heading={heading}
                      finish={finish}
                      start={start}
                    />
                  )}
                </div>

                {screen === "steps" && (
                  <footer className="trainingFooter">
                    <button
                      type="button"
                      className="trainingSkip"
                      onClick={skip}
                    >
                      Пропустить обучение
                    </button>
                    <div className="trainingNav">
                      {state.step > 0 && (
                        <button
                          type="button"
                          className="trainingBack"
                          onClick={previous}
                        >
                          <ArrowLeft aria-hidden="true" />
                          Назад
                        </button>
                      )}
                      <button
                        type="button"
                        className="primary trainingPrimary"
                        onClick={next}
                      >
                        {last ? "Завершить" : "Далее"}
                        {last ? (
                          <Check aria-hidden="true" />
                        ) : (
                          <ArrowRight aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    <p className="trainingKeys">
                      <kbd>←</kbd>
                      <kbd>→</kbd> листать
                      <span>·</span>
                      <kbd>Esc</kbd> закрыть
                    </p>
                  </footer>
                )}

                {screen === "welcome" && (
                  <footer className="trainingFooter trainingFooter--welcome">
                    {state.status === "new" || state.status === "progress" ? (
                      <>
                        <button
                          type="button"
                          className="trainingSkip"
                          onClick={skip}
                        >
                          Пропустить обучение
                        </button>
                        <label className="trainingAuto">
                          <input
                            type="checkbox"
                            checked={!state.hidden}
                            onChange={(event) =>
                              toggleHidden(event.target.checked)
                            }
                          />
                          Показывать при следующем входе
                        </label>
                      </>
                    ) : (
                      <p className="trainingFootnote">
                        Обучение можно открыть снова в меню или в настройках.
                      </p>
                    )}
                  </footer>
                )}

                {screen === "final" && (
                  <footer className="trainingFooter">
                    <p className="trainingFootnote">
                      Прогресс сохранён. Обучение можно запустить снова в меню
                      или в настройках.
                    </p>
                  </footer>
                )}

                <p className="visually-hidden" aria-live="polite">
                  {announcement}
                </p>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

/** Настройка обучения на странице «Настройки». */
export function OnboardingSettings({ userId }: { userId: string }) {
  const getState = useCallback(() => trainingState(userId), [userId]);
  const state = useSyncExternalStore(subscribeTraining, getState);
  const note = state.hidden
    ? "Обучение не будет открываться само. Запустить его можно вручную."
    : state.status === "done"
      ? "Обучение пройдено. При входе оно больше не появляется."
      : state.status === "skipped"
        ? "Обучение пропущено. При входе оно не появится, пока вы не начнёте его заново."
        : state.status === "progress"
          ? `При следующем входе обучение продолжится с шага ${state.step + 1}.`
          : "Обучение начнётся при следующем входе.";
  return (
    <section className="trainingSettings" aria-labelledby="training-settings-title">
      <div className="trainingSettingsMain">
        <h2 id="training-settings-title">Обучение</h2>
        <p>
          Короткое знакомство с приложением: план, заказы, люди, материалы и
          настройки. Его можно пройти заново или отключить автозапуск.
        </p>
        <div className="trainingSettingsStatus" data-status={state.status}>
          <span className="trainingSettingsDot" aria-hidden="true" />
          <strong>{trainingStatusText(state)}</strong>
        </div>
        {state.status === "progress" && (
          <div
            className="trainingSettingsBar"
            role="progressbar"
            aria-label="Прогресс обучения"
            aria-valuemin={1}
            aria-valuemax={trainingStepCount}
            aria-valuenow={state.step + 1}
          >
            <span style={{ width: trainingPercent(state) + "%" }} />
          </div>
        )}
      </div>
      <div className="trainingSettingsSide">
        <div className="trainingSettingsActions">
          {state.status === "progress" ? (
            <>
              <button
                type="button"
                className="primary"
                onClick={() => requestTraining("resume")}
              >
                Продолжить
                <ArrowRight aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => requestTraining("restart")}
              >
                <RotateCcw aria-hidden="true" />
                Начать заново
              </button>
            </>
          ) : (
            <button
              type="button"
              className="primary"
              onClick={() =>
                requestTraining(state.status === "new" ? "open" : "restart")
              }
            >
              {state.status === "new" ? "Начать обучение" : "Пройти заново"}
              {state.status === "new" ? (
                <ArrowRight aria-hidden="true" />
              ) : (
                <RotateCcw aria-hidden="true" />
              )}
            </button>
          )}
        </div>
        <label className="trainingSettingsAuto">
          <input
            type="checkbox"
            checked={!state.hidden}
            onChange={(event) =>
              saveTraining(userId, { hidden: !event.target.checked })
            }
          />
          Показывать при входе
        </label>
        <small>{note}</small>
      </div>
    </section>
  );
}
