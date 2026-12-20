import { PlanTools, type ToolMode } from "./PlanTools";
import { Account, CodeField } from "./Account";
import { Impact, type Comparison } from "./Impact";
import { Directory, Incoming } from "./Incoming";
import "./incoming.css";
import { GraphHistory, type GraphStep } from "./GraphHistory";
import { LockActions, LockMark, useLockMenu } from "./JobLocks";
import { groupContext, groupSlots } from "./groupMove";
import { useJobDrag, type DragOptions } from "./useJobDrag";
import { previewError, sameSlot, type Job } from "./jobMove";
import { MachineInspector } from "./MachineInspector";
import { OrderPane } from "./OrderPane";
import { OrderInspector } from "./OrderInspector";
import { Dialog } from "@mui/material";
import { PanelRight, Printer } from "lucide-react";
import { EntryBrand, Mark } from "./Brand";
import { Machine, SceneNav } from "./Machine";
import { Fault, AppBoundary, requestFault, previewCode } from "./Fault";
import "@fontsource-variable/inter/standard.css";
import { Timeline } from "./Timeline";
import {
  useLayoutEffect,
  useMemo,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import { getCoreRowModel, useReactTable } from "@tanstack/react-table";
import {
  ArrowRight,
  Eye,
  EyeOff,
  UserRound,
  LockKeyhole,
  Settings2,
  CalendarDays,
  Boxes,
  Users,
  History,
  FileUp,
  LogOut,
  RefreshCw,
  Plus,
  Download,
  SlidersHorizontal,
  ListFilter,
  TriangleAlert,
  ClipboardList,
  PauseCircle,
  Pin,
  UserRoundMinus,
  ArrowRightLeft,
  Save,
  ChevronLeft,
  ChevronRight,
  Search,
  FileSpreadsheet,
  X,
  Menu,
  ChevronDown,
  ArrowUpRight,
} from "lucide-react";
import {
  api,
  demo,
  Failure,
  edited,
  mergeChanges,
  describe,
  type Issue,
  type User,
  type Order,
  type Inputs,
  type Book,
  type MonthlyPlan,
  type MonthlyLine,
  type Plan,
  type Preview,
  type Summary,
  type Change,
  type People,
  type Result,
  type Lock,
} from "./api";
import {
  Editor,
  local,
  priorities,
  kinds,
  type Config,
  type Mode,
} from "./forms";
import "./style.css";
import "./workspace.css";
import "./appearance.css";
import "./motion.css";
import "./login.css";
import "./ledger.css";
import { Segmented } from "./Segmented";
import { Appearance } from "./Appearance";
import { Onboarding, OnboardingSettings } from "./Onboarding";
document.documentElement.classList.add("js");
const client = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
});
const nav = [
  ["schedule", "План производства", CalendarDays],
  ["orders", "Заказы", ClipboardList],
  ["staff", "Персонал", Users],
  ["materials", "Материалы", Boxes],
  ["imports", "Импорт данных", FileUp],
  ["history", "История версий", History],
  ["catalog", "Справочники", Boxes],
] as const;
const fmt = (n?: number | null) =>
  n == null ? "–" : n.toLocaleString("ru-RU", { maximumFractionDigits: 3 });
const date = (v: string) =>
  new Date(v.slice(0, 10) + "T12:00:00Z").toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
    timeZone: "Europe/Volgograd",
  });
const time = (v: string) => v.slice(11, v.slice(17, 19) === "00" ? 16 : 19);
const people = (p: People) => p.men + " м / " + p.women + " ж";
const byId = encodeURIComponent;
const months = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];

function MonthlyView({
  plan,
  create,
  close,
}: {
  plan: MonthlyPlan & { name: string };
  create?: (item: MonthlyLine) => void;
  close: () => void;
}) {
  const [month, selectMonth] = useState(
    Math.min(...plan.lines.map((x) => x.month)),
  );
  const [query, search] = useState("");
  const items = plan.lines.filter(
    (x) =>
      x.month === month &&
      [x.product, x.customer, x.area]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <section className="monthlyView">
      <div className="actions">
        <h2>Помесячный план</h2>
        <span>{plan.name}</span>
        <div className="spacer" />
        <button onClick={close}>Закрыть просмотр</button>
      </div>
      <p>
        План в штуках с листа «массив». Просмотр доступен до обновления
        страницы.{" "}
        {create
          ? "Перед созданием заказа проверьте количество, позицию и срок."
          : "Для создания заказов загрузите или откройте сменную книгу со справочником и штатом."}
      </p>
      <div className="actions">
        <select
          aria-label="Месяц плана"
          value={month}
          onChange={(e) => selectMonth(Number(e.target.value))}
        >
          {months.map(
            (m, k) =>
              plan.lines.some((x) => x.month === k + 1) && (
                <option key={m} value={k + 1}>
                  {m}
                </option>
              ),
          )}
        </select>
        <input
          type="search"
          aria-label="Поиск по месячному плану"
          placeholder="Клиент, товар или цех"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <strong>
          {items.length} поз. · {fmt(items.reduce((sum, x) => sum + x.qty, 0))}{" "}
          шт.
        </strong>
      </div>
      <Grid
        heads={[
          "Строка",
          "Покупатель",
          "Номенклатура",
          "Цех / станок",
          "План, шт.",
          ...(create ? ["Действие"] : []),
        ]}
        rows={items.map((x) => [
          x.row,
          x.customer,
          x.product,
          x.area || "–",
          fmt(x.qty),
          ...(create
            ? [
                <button className="link" onClick={() => create(x)}>
                  В заказ
                </button>,
              ]
            : []),
        ])}
        empty="Совпадений нет"
      />
    </section>
  );
}

function Grid({
  scrollRef,
  onPointerDown,
  ledger,
  heads,
  rows,
  empty = "Нет записей для отображения",
}: {
  onPointerDown?: React.PointerEventHandler<HTMLDivElement>;
  scrollRef?: React.RefObject<HTMLDivElement | null>;
  ledger?: {
    group: boolean;
    orders: Order[];
    selected?: string;
    pick: (order: Order) => void;
    sort: () => void;
    asc: boolean;
  };
  heads: string[];
  rows: ReactNode[][];
  empty?: string;
}) {
  // Переставляем дату только в ведомости. Индексы столбцов расчёта сохраняются.
  const sequence = heads.map((_, j) => j);
  if (ledger?.group) sequence.unshift(...sequence.splice(4, 1));
  const table = useReactTable<ReactNode[]>({
    data: rows,
    columns: heads.map((h, j) => ({ id: h, accessorFn: (r) => r[j] })),
    getCoreRowModel: getCoreRowModel(),
  });
  return (
    <div
      onPointerDown={onPointerDown}
      ref={scrollRef}
      className="scroll"
      data-table={heads[1]}
      data-ledger={ledger?.group || undefined}
      tabIndex={0}
      role="region"
      aria-label={"Таблица: " + heads.slice(0, 2).join(", ")}
    >
      <table>
        <caption className="visually-hidden">{heads.join(", ")}</caption>
        <thead>
          <tr>
            {sequence.map((j) => (
              <th
                scope="col"
                key={j}
                aria-sort={
                  ledger?.group && j === 4
                    ? ledger.asc
                      ? "ascending"
                      : "descending"
                    : undefined
                }
              >
                {ledger?.group && j === 4 ? (
                  <button className="link" onClick={ledger.sort}>
                    {heads[j]} {ledger.asc ? "↓" : "↑"}
                  </button>
                ) : (
                  heads[j]
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.getRowModel().rows.map((r, index) => {
            const order = ledger?.orders[index];
            const cells = r.getVisibleCells();
            const first =
              order && ledger?.orders[index - 1]?.ship_date !== order.ship_date;
            return (
              <tr
                key={order?.order_id ?? r.id}
                data-start={first || undefined}
                aria-selected={
                  order ? ledger?.selected === order.order_id : undefined
                }
                onClick={
                  order
                    ? (e) => {
                        if (!(e.target as Element).closest("button"))
                          ledger?.pick(order);
                      }
                    : undefined
                }
              >
                {sequence.map((j) => (
                  <td key={j}>
                    {ledger?.group && order && j === 4 ? (
                      first ? (
                        <strong>{date(order.ship_date)}</strong>
                      ) : (
                        <span className="visually-hidden">
                          {date(order.ship_date)}
                        </span>
                      )
                    ) : (
                      cells[j].getValue<ReactNode>()
                    )}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      {!rows.length && <p className="empty">{empty}</p>}
    </div>
  );
}
/** Все дни горизонта доступны одному жесту. Календарь прокручивает таблицу
 * к выбранной дате, сохраняя ячейку, которая удерживает указатель. */
function DateBoard(
  options: DragOptions & {
    dates: string[];
    offset: number;
    machines: Inputs["machines"];
    selectedMachine?: string;
    selectedJob?: string;
    inspectMachine: (id: string) => void;
    inspectJob: (id: string) => void;
    relatedJob: (j: Job) => boolean | undefined;
  },
) {
  const {
    dates,
    offset,
    machines,
    inputs: i,
    result,
    selectedMachine,
    selectedJob,
    inspectMachine,
    inspectJob,
    relatedJob,
  } = options;
  const scrollRef = useRef<HTMLDivElement>(null);
  // Движение курсора меняет только подсказку. Не сканируем весь план для каждой ячейки.
  const byMachine = useMemo(() => {
    const index = new Map<string, Map<string, Job[]>>();
    for (const job of [...(result?.jobs ?? [])].sort((a, b) =>
      a.start.localeCompare(b.start),
    )) {
      if (options.locks.only && !job.locked) continue;
      const date = job.start.slice(0, 10);
      const days = index.get(job.machine_id) ?? new Map<string, Job[]>();
      const list = days.get(date) ?? [];
      list.push(job);
      days.set(date, list);
      index.set(job.machine_id, days);
    }
    return index;
  }, [result, options.locks.only]);
  const drag = useJobDrag(options, { dates });
  const ghost = drag.ghost;
  const day = dates[offset];
  useLayoutEffect(() => {
    const box = scrollRef.current;
    const cell = box?.querySelector("thead tr")?.children[offset + 1] as
      HTMLElement | undefined;
    const first = box?.querySelector("thead tr")?.children[1] as
      HTMLElement | undefined;
    if (box && cell && first)
      box.scrollLeft = cell.offsetLeft - first.offsetLeft;
  }, [day, offset]);
  return (
    <>
      {ghost && (
        <div
          className="moveHint"
          data-error={!!ghost.error}
          style={{ left: ghost.x, top: ghost.y }}
        >
          <strong>
            {ghost.slots.length > 1
              ? "Заданий: " + ghost.slots.length
              : ghost.slot.order_id}{" "}
            · {ghost.slot.machine_id} · {date(ghost.slot.start)}
          </strong>
          <div>
            {ghost.error ||
              time(ghost.slot.start) +
                "–" +
                time(ghost.slot.end) +
                " · Esc для отмены"}
          </div>
        </div>
      )}
      {drag.notice && (
        <div className="moveNotice" role="alert">
          {drag.notice}
        </div>
      )}
      {drag.marquee.overlay}
      <Grid
        onPointerDown={drag.marquee.begin}
        scrollRef={scrollRef}
        heads={[
          "Станок",
          ...dates.map(
            (d) =>
              date(d) +
              " · " +
              new Date(d).toLocaleDateString("ru", {
                weekday: "short",
                timeZone: "Europe/Volgograd",
              }),
          ),
        ]}
        rows={machines.map((m) => [
          <button
            className="machine link"
            onClick={() => inspectMachine(m.machine_id)}
            aria-expanded={selectedMachine === m.machine_id}
          >
            <b>{m.machine_id}</b>
            <small>{m.area}</small>
          </button>,
          ...dates.map((d) => {
            const jobs = byMachine.get(m.machine_id)?.get(d) ?? [];
            const target = ghost?.slots.some(
              (slot) =>
                slot.machine_id === m.machine_id && slot.start.startsWith(d),
            );
            const available = drag.choices?.get(d)?.has(m.machine_id);
            return (
              <div
                className="slot"
                data-only-locks={options.locks.only || undefined}
                data-day={d}
                data-machine={m.machine_id}
                data-available={available || undefined}
                data-drop={
                  target ? (ghost?.error ? "blocked" : "ready") : undefined
                }
              >
                {jobs.map((j) => (
                  <button
                    {...drag.handlers(j)}
                    key={j.job_id}
                    data-related={relatedJob(j)}
                    title={
                      options.movable(j)
                        ? "Нажмите для разбора или перетащите на другую дату и станок"
                        : "Разобрать заказ"
                    }
                    aria-pressed={
                      options.selection.active
                        ? options.selection.jobs.includes(j)
                        : selectedJob === j.job_id
                    }
                    className={"job " + (j.shift === "2" ? "second" : "")}
                    onClick={() => inspectJob(j.job_id)}
                  >
                    <b>
                      {j.locked && <LockMark />}
                      {j.order_id} · {fmt(j.qty)} шт.
                      {result?.jobs.some(
                        (other) =>
                          other.order_id === j.order_id &&
                          other.operation === j.operation &&
                          other.job_id !== j.job_id,
                      )
                        ? " · часть"
                        : ""}
                    </b>
                    <small>
                      {j.shift} см. с {time(j.start)} до {time(j.end)}{" "}
                      {j.operation === "press"
                        ? "Пресс"
                        : j.operation === "prep"
                          ? "Подготовка"
                          : ""}
                    </small>
                  </button>
                ))}
                {i.outages.some(
                  (x) =>
                    x.machine_id === m.machine_id &&
                    x.start.slice(0, 10) <= d &&
                    Date.parse(x.end) > Date.parse(d + "T00:00:00+03:00"),
                ) && <span className="orange badge">Простой</span>}
              </div>
            );
          }),
        ])}
      />
    </>
  );
}

function App() {
  const [waiting, wait] = useState(0);
  const [sending, send] = useState(false);
  useEffect(() => {
    if (waiting > 0) {
      const t = setTimeout(() => wait(waiting - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [waiting]);
  const {
    data: user,
    refetch,
    errorUpdatedAt,
    isPending,
    error,
  } = useQuery({
    queryKey: ["session"],
    networkMode: "always",
    queryFn: () => api<User>("/auth/me"),
  });
  const [err, setErr] = useState("");
  const [factor, askFactor] = useState(false);
  const [revealed, reveal] = useState(false);
  const loginInput = useRef<HTMLInputElement>(null);
  function demoLogin(name: string) {
    if (!demo || !loginInput.current) return;
    loginInput.current.value = name;
    loginInput.current.focus();
  }
  if (isPending)
    return (
      <div className="connecting" role="status">
        <Mark />
        <p>Подключение к BIONIX…</p>
      </div>
    );
  if (!user && error && !(error instanceof Failure && [401,423].includes(error.status)))
    return (
      <Fault
        key={errorUpdatedAt}
        {...requestFault(error)}
        retry={() => void refetch()}
      />
    );
  if (!user)
    return (
      <main className="entry login">
        <EntryBrand />
        <form
          aria-labelledby="loginTitle"
          onSubmit={async (e) => {
            e.preventDefault();
            if (sending || waiting) return;
            setErr("");
            reveal(false);
            send(true);
            try {
              client.setQueryData(
                ["session"],
                await api<User>(
                  "/auth/login",
                  undefined,
                  Object.fromEntries(new FormData(e.currentTarget)),
                ),
              );
              askFactor(false);
            } catch (e) {
              if (e instanceof Failure && e.code === "TOTP_REQUIRED") {
                askFactor(true);
                setErr("Введите новый код из приложения или резервный код");
                return;
              }
              if (e instanceof Failure) wait(e.retryAfter);
              setErr(
                e instanceof Failure && e.status === 401
                  ? "Неверный логин или пароль"
                  : e instanceof Failure
                    ? e.message
                    : "Не удалось подключиться к серверу",
              );
            } finally {
              send(false);
            }
          }}
        >
          <h1 id="loginTitle">Вход в систему</h1>
          <p className="loginNote">
            {demo
              ? "Деморежим без пароля. Выберите роль или введите логин."
              : "Введите логин и пароль рабочей учётной записи."}
          </p>
          {demo && (
            <div className="demoRoles">
              <button type="button" onClick={() => demoLogin("planner")}>
                <UserRound />
                Планировщик
              </button>
              <button type="button" onClick={() => demoLogin("viewer")}>
                <Eye />
                Просмотр
              </button>
            </div>
          )}
          <div className="loginField">
            <label htmlFor="accountLogin">Логин</label>
            <div>
              <UserRound aria-hidden="true" />
              <input
                ref={loginInput}
                required
                onChange={() => askFactor(false)}
                id="accountLogin"
                name="login"
                autoComplete="username"
                placeholder="Введите логин"
                autoCapitalize="none"
                spellCheck={false}
              />
            </div>
          </div>
          {!demo && (
            <div className="loginField">
              <label htmlFor="accountPassword">Пароль</label>
              <div>
                <LockKeyhole aria-hidden="true" />
                <input
                  id="accountPassword"
                  type={revealed ? "text" : "password"}
                  required
                  name="password"
                  autoComplete="current-password"
                  placeholder="Введите пароль"
                />
                <button
                  type="button"
                  aria-label={revealed ? "Скрыть пароль" : "Показать пароль"}
                  onClick={() => reveal(!revealed)}
                >
                  {revealed ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>
          )}
          {factor && <CodeField />}
          <button disabled={sending || waiting > 0} className="primary">
            {waiting
              ? "Повтор через " + waiting + " с"
              : sending
                ? "Вход…"
                : "Войти"}
            {!sending && !waiting && <ArrowRight aria-hidden="true" />}
          </button>
          <p className="formMessage" role="alert">
            {err}
          </p>
        </form>
        <Machine code="line" />
        {demo && <SceneNav current="line" />}
      </main>
    );
  return <Work key={user.session_id ?? user.user.id} user={user} />;
}
function currentPage() {
  const path = location.pathname.slice(1).replace(/\/+$/, "");
  return !path || path === "login" ? "schedule" : path;
}
function Work({ user }: { user: User }) {
  const [tool,setTool] = useState<ToolMode>();
  const [comparison, setComparison] = useState<Comparison>();
  const [incoming, receive] = useState<File[]>([]);
  async function scenarios(list: Change[], c: Config) {
    if (!book) return;
    const choices: Preview[] = [];
    // Учебный симулятор не различает стратегии планировщика.
    if (demo) choices.push(await requestPreview(book,c,plan?.version ?? 0,list));
    else for (const strategy of ["deadline", "output", "labor"] as const)
      choices.push(
        await requestPreview(book, c, plan?.version ?? 0, list, strategy),
      );
    setComparison({ choices, config: c, list, before: result });
  }
  const [page, go] = useState(currentPage);
  const [unavailable, setUnavailable] =
    useState<ReturnType<typeof requestFault>>();
  const [books, setBooks] = useState<Book[]>([]),
    [book, setBook] = useState<Book>(),
    [base, setBase] = useState<Inputs>(),
    [plan, setPlan] = useState<Plan>(),
    [history, setHistory] = useState<Summary[]>([]);
  const [preview, setPreview] = useState<Preview>(),
    [changes, setChanges] = useState<Change[]>([]),
    [mode, edit] = useState<Mode>(),
    [order, setOrder] = useState<Order>();
  const [config, setConfig] = useState<Config>({
      start: "",
      days: 9,
      asOf: "",
    }),
    [offset, move] = useState(0),
    [area, filter] = useState(""),
    [search, find] = useState(""),
    [priority, rank] = useState(""),
    [state, status] = useState(""),
    [ship, shipping] = useState("");
  const [busy, setBusy] = useState(false),
    [error, fail] = useState(""),
    [compare, showDiff] = useState(false),
    [warn, showWarn] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [mobile, setMobile] = useState(
    () => matchMedia("(max-width: 700px)").matches,
  );
  const navigation = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const restoreMenuFocus = useRef(false);
  function dismissMenu() {
    restoreMenuFocus.current = true;
    setMobileMenu(false);
  }
  useEffect(() => {
    const query = matchMedia("(max-width: 700px)");
    const update = () => {
      setMobile(query.matches);
      setMobileMenu(false);
    };
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!mobileMenu) {
      if (restoreMenuFocus.current) {
        restoreMenuFocus.current = false;
        menuButton.current?.focus();
      }
      return;
    }
    if (!mobile) return;
    const previous = document.body.style.overflowY;
    document.body.style.overflowY = "hidden";
    navigation.current
      ?.querySelector<HTMLButtonElement>(".mobileClose")
      ?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        restoreMenuFocus.current = true;
        setMobileMenu(false);
      }
      if (event.key === "Tab") {
        const items = navigation.current?.querySelectorAll<HTMLButtonElement>(
          "button:not(:disabled)",
        );
        if (!items?.length) return;
        const first = items[0],
          last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflowY = previous;
      document.removeEventListener("keydown", handleKey);
    };
  }, [mobileMenu, mobile]);
  const lock = useRef(false),
    saveKey = useRef(""),
    uploadKey = useRef<{ file: File; key: string } | null>(null);
  const get = <T,>(p: string, b?: unknown, k?: string) => api<T>(p, user, b, k);
  const viewer = user.user.role === "viewer";
  const old = !!plan && plan.version !== book?.latest_version;
  const [monthly, setMonthly] = useState<MonthlyPlan & { name: string }>();
  const [sourceLine, setSourceLine] = useState<MonthlyLine>();
  const [pendingFile, chooseFile] = useState<File>();
  const [issues, setIssues] = useState<Issue[]>([]),
    [conflict, stale] = useState(false),
    [latest, review] = useState<Plan>(),
    [retry, setRetry] = useState<string>(),
    [offline, down] = useState(!demo && !navigator.onLine),
    [uploadName, setUpload] = useState(""),
    [limited, limit] = useState(false);
  useEffect(() => {
    if (demo) return;
    const stop = () => down(true);
    const start = () => {
      down(false);
      void client.invalidateQueries({ queryKey: ["session"] });
    };
    window.addEventListener("offline", stop);
    window.addEventListener("online", start);
    return () => {
      window.removeEventListener("offline", stop);
      window.removeEventListener("online", start);
    };
  }, []);
  const write = !viewer && !old && !offline && !limited;
  const dirty = changes.length > 0;
  const result = preview?.result ?? plan?.result;
  const i = preview?.inputs ?? (base && edited(base, changes));
  const dates = Array.from({ length: config.start ? config.days : 0 }, (_, j) =>
    new Date(Date.parse(config.start) + 86400000 * j)
      .toISOString()
      .slice(0, 10),
  );
  const day = dates[offset] ?? config.start;
  function route(p: string) {
    setDrawer(false);
    window.history.pushState(null, "", "/" + p);
    go(p);
    window.scrollTo(0, 0);
    showWarn(false);
    showDiff(false);
    setMobileMenu(false);
    if (mobile)
      requestAnimationFrame(() =>
        document.getElementById("workspace")?.focus(),
      );
  }
  function logout() {
    client.setQueryData(["session"], null);
    window.history.replaceState(null, "", "/login");
  }
  /** Сериализация действий исключает поздний ответ поверх правок. При ошибке черновик остаётся в памяти. */
  async function run(fn: () => Promise<void>, initialLoad = false) {
    if (lock.current || limited) return;
    setIssues([]);
    lock.current = true;
    setBusy(true);
    fail("");
    try {
      await fn();
    } catch (e) {
      if (e instanceof Failure && e.status === 401) {
        client.setQueryData(["session"], null);
        window.history.replaceState(null, "", "/login");
        return;
      }
      if (e instanceof Failure) {
        setIssues(e.issues);
        if (e.status === 403) {
          setPreview(undefined);
          setRetry(undefined);
          void client.invalidateQueries({ queryKey: ["session"] });
        }
        if (e.status === 429) {
          limit(true);
          setTimeout(() => limit(false), e.retryAfter * 1000);
        }
        if (e.status === 409 || e.status === 410) {
          setPreview(undefined);
          setRetry(undefined);
          stale(e.code === "VERSION_CONFLICT");
        }
      }
      if (initialLoad) setUnavailable(requestFault(e));
      fail(
        e instanceof Failure
          ? e.message
          : "Связь прервана или ответ не соответствует контракту. Проверьте соединение и повторите действие.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function requestPreview(
    b: Book,
    c: Config,
    version: number,
    list: Change[],
    strategy?: "deadline" | "output" | "labor",
  ) {
    return get<Preview>("/plans/preview", {
      dataset_id: b.dataset_id,
      base_version: version,
      start_date: c.start,
      days: c.days,
      as_of: local(c.asOf),
      changes: list,
      strategy,
    });
  }
  async function calculate(
    b: Book,
    c: Config,
    version: number,
    list: Change[],
  ) {
    const p = await requestPreview(b, c, version, list);
    if (steps.length && list === changes && validHistory)
      recordStep(p, list, [], "calculate");
    setPreview(p);
    setRetry(undefined);
    stale(false);
    saveKey.current = crypto.randomUUID();
    showDiff(p.result.diff.length > 0);
  }
  async function open(b: Book, pid?: string, auto = false) {
    const { items } = await get<{ items: Summary[] }>(
      "/plans?dataset_id=" + byId(b.dataset_id),
    );
    const id = pid ?? items[0]?.plan_id;
    const p = id ? await get<Plan>("/plans/" + byId(id)) : undefined;
    const inputs =
      p?.inputs ??
      (await get<{ inputs: Inputs }>("/imports/" + byId(b.dataset_id))).inputs;
    const dates = inputs.orders
        .flatMap((o) => [o.period_start ?? o.ship_date, o.ship_date])
        .sort(),
      start =
        p?.request.start_date ??
        dates[0] ??
        new Date().toISOString().slice(0, 10);
    const c = {
      start,
      days:
        p?.request.days ??
        Math.min(
          366,
          1 +
            Math.max(
              0,
              (Date.parse(dates.at(-1) ?? start) - Date.parse(start)) /
                86400000,
            ),
        ),
      asOf: p?.request.as_of.slice(0, 16) ?? start + "T07:30",
    };
    review(undefined);
    stale(false);
    setRetry(undefined);
    setBook({ ...b, latest_version: items[0]?.version ?? 0 });
    setBase(inputs);
    setPlan(p);
    setHistory(items);
    setPreview(undefined);
    setChanges([]);
    setConfig(c);
    move(0);
    filter("");
    find("");
    searchMaterials("");
    rank("");
    shipping("");
    status("");
    showDiff(false);
    showWarn(false);
    if (auto && !p && !viewer) await calculate(b, c, 0, []);
  }
  function loadWorkspace() {
    if (lock.current || limited) return;
    setUnavailable(undefined);
    void run(async () => {
      const { items } = await get<{ items: Book[] }>("/imports");
      setBooks(items);
      if (!items.length) {
        if (page !== "settings" && page !== "imports" && page !== "catalog")
          route("imports");
      } else {
        await open(items[0], undefined, demo);
      }
    }, true);
  }
  const known = page === "settings" || nav.some(([p]) => p === page);
  useEffect(() => {
    if (location.pathname === "/login")
      window.history.replaceState(null, "", "/schedule");
    if (known && !base && !book && !books.length && !unavailable)
      loadWorkspace();
  }, [known]);
  useEffect(() => {
    const back = () => go(currentPage());
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  useEffect(() => {
    function check(e: BeforeUnloadEvent) {
      if (dirty) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    window.addEventListener("beforeunload", check);
    return () => window.removeEventListener("beforeunload", check);
  }, [dirty]);
  const discard = () => !dirty || confirm("Сбросить несохранённые изменения?");
  function change(list: Change[]) {
    setRetry(undefined);
    review(undefined);
    setChanges(mergeChanges(changes, list));
    setPreview(undefined);
    showDiff(false);
    showWarn(false);
  }
  function modify(o?: Order) {
    setSourceLine(undefined);
    setOrder(o);
    edit("Заказ");
  }
  function upload(f?: File) {
    if (!f || offline || limited || !discard()) return;
    if (uploadKey.current?.file !== f) uploadKey.current = null;
    setUpload(f.name + " · " + fmt(f.size / 1024) + " КБ");
    if (!/\.xlsx$/i.test(f.name) || f.size > 10485760)
      return fail("Выберите один XLSX до 10 МиБ");
    void run(async () => {
      const form = new FormData();
      form.set("file", f);
      if (uploadKey.current?.file !== f)
        uploadKey.current = { file: f, key: crypto.randomUUID() };
      const b = await get<Book | MonthlyPlan>(
        "/imports",
        form,
        uploadKey.current.key,
      );
      if ("lines" in b) {
        uploadKey.current = null;
        setMonthly({ ...b, name: f.name });
        setUpload("");
        return;
      }
      uploadKey.current = null;
      setBooks([b, ...books]);
      await open(b);
      route("orders");
    });
  }
  async function save(note: string) {
    setRetry(note);
    const p = await get<Plan>(
      "/plans",
      {
        preview_id: preview!.preview_id,
        base_version: plan?.version ?? 0,
        note,
      },
      saveKey.current,
    );
    setPlan(p);
    setRetry(undefined);
    setHistory([p, ...history]);
    setBase(p.inputs);
    setPreview(undefined);
    setChanges([]);
    setBook({ ...book!, latest_version: p.version });
    setBooks(
      books.map((b) =>
        b.dataset_id === book?.dataset_id
          ? { ...b, latest_version: p.version }
          : b,
      ),
    );
    showDiff(false);
  }
  function download(p: Summary) {
    void run(async () => {
      const blob = await get<Blob>("/plans/" + byId(p.plan_id) + "/export");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "plan-v" + p.version + ".xlsx";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  }
  const actions = (m: Mode, label: string = m) =>
    write && (
      <button onClick={() => edit(m)}>
        {m === "Простой" ? (
          <PauseCircle />
        ) : m === "Невыход" ? (
          <UserRoundMinus />
        ) : m === "Закрепление" ? (
          <Pin />
        ) : null}
        {label}
      </button>
    );
  // В плане доступен весь список, в разделах только замечания по их данным.
  const conflicts = (result?.conflicts ?? []).filter(
    (c) =>
      page === "schedule" ||
      (page === "orders" && c.order_id) ||
      (page === "staff" && c.unit === "people") ||
      (page === "materials" &&
        (c.unit === "kg" ||
          [
            "MATERIAL_SHORTAGE",
            "PREP_LATE",
            "PRESS_SHORTAGE",
            "DATA_MISSING",
          ].includes(c.code))),
  );
  const sk = (o: Order) => i?.skus.find((s) => s.sku === o.sku);
  function jump(id: string) {
    showWarn(false);
    route("orders");
    pick(id);
    find(id);
    status("");
    rank("");
    shipping("");
  }
  const blocked = dirty && !preview;
  const [journal, setJournal] = useState<{ steps: GraphStep[]; index: number }>(
    { steps: [], index: 0 },
  );
  const { steps, index: stepIndex } = journal;
  const moves = steps.slice(0, stepIndex);
  const lastMove = moves.at(-1);
  // Снимки относятся только к одному набору исходных данных. При выходе
  // за пределы черновика нельзя вернуть чужой preview_id или старую версию.
  const currentPreview = lastMove ? lastMove.after : steps[0]?.before;
  const currentChanges = lastMove ? lastMove.nextChanges : steps[0]?.changes;
  const validHistory =
    !steps.length || (currentPreview === preview && currentChanges === changes);
  useEffect(() => {
    if (!validHistory) setJournal({ steps: [], index: 0 });
  }, [validHistory]);
  function recordStep(
    after: Preview,
    nextChanges: Change[],
    slots: Lock[],
    kind: GraphStep["kind"],
  ) {
    const step = {
      before: preview,
      after,
      changes,
      nextChanges,
      slots,
      kind,
      time: Date.now(),
    };
    setJournal({ steps: [...moves, step], index: stepIndex + 1 });
  }
  const canMove =
    write &&
    !busy &&
    !blocked &&
    !conflict &&
    retry === undefined &&
    !!result &&
    !!book;
  function movable(job: Job) {
    return (
      canMove &&
      job.operation === "production" &&
      (!job.locked ||
        [...moves]
          .reverse()
          .find(
            (m) =>
              m.kind === "calculate" ||
              m.slots.some((slot) => sameSlot(slot, job)),
          )?.kind === "move")
    );
  }
  /** Сначала запрашиваем новый предпросмотр. До подтверждения сервером
   * текущий результат и все посторонние правки остаются неизменными. */
  function relocate(group: Job[], slot: Lock) {
    if (
      !book ||
      !i ||
      !result ||
      group.some((j) => !movable(j) || !result.jobs.includes(j)) ||
      sameSlot(group[0], slot)
    )
      return;
    const context = groupContext(
      i,
      result.jobs,
      group,
      local(config.asOf),
      dates,
    );
    const slots = groupSlots(group, slot);
    const reason = context.check(slots);
    if (reason) return fail(reason);
    applyLocks("move", slots, [...context.locks, ...slots]);
  }
  /** Список закреплений в API заменяется целиком. Подтверждаем весь набор
   * одним расчётом, а снимок до операции используем для общей отмены. */
  function applyLocks(
    kind: "move" | "pin" | "unpin",
    slots: Lock[],
    locks: Lock[],
  ) {
    if (!book || !result || !canMove || !slots.length) return;
    const list = mergeChanges(changes, [{ op: "set_locks", value: locks }]);
    void run(async () => {
      const next = await requestPreview(book, config, plan?.version ?? 0, list);
      const error = previewError(
        result,
        next.result,
        kind === "unpin" ? [] : slots,
      );
      if (error)
        return fail(
          (kind === "move"
            ? "Перенос отклонён. "
            : "Закрепления не изменены. ") + error,
        );
      if (
        kind === "unpin" &&
        next.result.jobs.some(
          (j) => j.locked && slots.some((x) => sameSlot(x, j)),
        )
      )
        return fail("Расчёт не подтвердил снятие закрепления");
      recordStep(next, list, slots, kind);
      setChanges(list);
      setPreview(next);
      if (kind !== "move") restoreJob(next.result);
      saveKey.current = crypto.randomUUID();
      showDiff(false);
    });
  }
  function changeLocks(jobs: Job[], pin: boolean) {
    if (
      !i ||
      !result ||
      !jobs.length ||
      jobs.some((j) => !allowed(j) || j.locked === pin)
    )
      return;
    const slots = jobs.map(({ machine_id, order_id, start, end, qty }) => ({
      machine_id,
      order_id,
      start,
      end,
      qty,
    }));
    const other = i.locks.filter(
      (lock) => !slots.some((slot) => sameSlot(slot, lock)),
    );
    applyLocks(
      pin ? "pin" : "unpin",
      slots,
      pin ? [...other, ...slots] : other,
    );
  }
  function allowed(job: Job) {
    return (
      canMove &&
      job.operation === "production" &&
      !!result?.jobs.includes(job) &&
      (!job.locked || !!i?.locks.some((lock) => sameSlot(lock, job)))
    );
  }
  function restoreJob(next?: Result) {
    if (!selectedJob) return;
    const found =
      next?.jobs.find((j) => sameSlot(selectedJob, j)) ??
      next?.jobs.find(
        (j) => j.order_id === selectedJob.order_id && j.qty === selectedJob.qty,
      );
    if (found && !found.locked) setOnlyLocked(false);
    setJobId(found?.job_id ?? "");
  }
  /** Восстанавливаем результат вместе с черновыми правками. Перемещение
   * курсора не отправляет запись и не удаляет доступные шаги вперёд. */
  function restoreStep(index: number) {
    if (
      !validHistory ||
      !canMove ||
      lock.current ||
      !steps.length ||
      index === stepIndex ||
      index < 0 ||
      index > steps.length
    )
      return;
    const target = index ? steps[index - 1].after : steps[0].before;
    const list = index ? steps[index - 1].nextChanges : steps[0].changes;
    setChanges(list);
    setPreview(target);
    restoreJob(target?.result ?? plan?.result);
    setJournal({ steps, index });
    pickJobs(undefined);
    saveKey.current = crypto.randomUUID();
    showDiff(false);
    showWarn(false);
    setIssues([]);
    fail("");
  }
  const [picked, pick] = useState("");
  const [panel, setPanel] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [asc, setAsc] = useState(true);
  const [daily, setDaily] = useState(true),
    [columns, setColumns] = useState("main");

  const [onlyLocked, setOnlyLocked] = useState(false);
  const [pickedJobs, pickJobs] = useState<Job[]>();
  const { context, popup } = useLockMenu(
    pickedJobs ?? [],
    allowed,
    changeLocks,
  );
  const lockTools = { only: onlyLocked, allowed, context, apply: changeLocks };
  const [jobId, setJobId] = useState("");
  const [locateTick, setLocateTick] = useState(0);
  const [showChart, setShowChart] = useState(false);
  const [machineId, setMachineId] = useState("");
  useEffect(() => {
    setMachineId("");
  }, [page, area]);
  const onPlan = page === "schedule";
  // Выбор привязан к конкретной партии. Поиск и фильтры ведомости на график не влияют.
  const scheduled =
    onPlan && jobId
      ? (result?.jobs.filter(
          (j) =>
            (!area || j.area === area) &&
            (!onlyLocked || j.locked) &&
            (daily
              ? j.start.startsWith(day)
              : dates.includes(j.start.slice(0, 10))),
        ) ?? [])
      : [];
  const selectedJob = scheduled.find((j) => j.job_id === jobId);
  useEffect(() => {
    setJobId((old) => (result?.jobs.some((j) => j.job_id === old) ? old : ""));
    if (!result?.jobs.some((j) => j.locked)) setOnlyLocked(false);
  }, [result]);
  useEffect(() => {
    if (!onPlan) setJobId("");
  }, [onPlan]);
  /** Ручная смена среза снимает выбор партии. Переход из карточки меняет
   * срез и партию вместе, в том числе при переходе из ведомости заказов. */
  function changeDate(index: number) {
    if (index !== offset) setJobId("");
    move(index);
  }
  function changeMode(next: boolean) {
    if (daily !== next) setJobId("");
    setDaily(next);
  }
  function locateJob(id: string, fromMachine = false) {
    const job = result?.jobs.find((j) => j.job_id === id);
    if (!job || blocked) return;
    if (!job.locked) setOnlyLocked(false);
    const index = dates.indexOf(job.start.slice(0, 10));
    if (index < 0) return;
    if (!onPlan) route("schedule");
    if (area && area !== job.area) filter("");
    if (job.machine_id !== machineId) setMachineId("");
    move(index);
    setDaily(true);
    setJobId(id);
    setShowChart(mobile && !fromMachine);
    setLocateTick((tick) => tick + 1);
  }
  const machine = onPlan
    ? i?.machines.find(
        (m) => m.machine_id === machineId && (!area || m.area === area),
      )
    : undefined;
  function inspectMachine(id: string) {
    setJobId("");
    setShowChart(false);
    setMachineId(machineId === id && !jobId ? "" : id);
  }
  function inspectJob(id: string) {
    setShowChart(false);
    setMachineId("");
    setJobId(id);
  }
  function closeInspector() {
    if (onPlan) {
      setJobId("");
      setMachineId("");
    } else if (mobile) setDrawer(false);
    else setPanel(false);
  }
  const panelOpen = mobile ? drawer : panel;
  function selectOrder(o: Order) {
    pick(o.order_id);
    if (mobile) setDrawer(true);
    else setPanel(true);
  }
  // Выбор, пагинация и таблица всегда используют один отфильтрованный список.
  const visibleOrders =
    (page === "orders" || selectedJob) && i
      ? i.orders
          .map((o) => ({
            ...o,
            product: sk(o),
            need: result?.needs.find((n) => n.order_id === o.order_id),
            stock: i.stocks.find((t) => t.sku === o.sku),
            jobs: result?.jobs.filter((j) => j.order_id === o.order_id) ?? [],
            issue: conflicts.find((c) => c.order_id === o.order_id),
          }))
          .filter((o) =>
            onPlan
              ? scheduled.some((j) => j.order_id === o.order_id)
              : [o.order_id, o.sku, o.customer, o.product?.name]
                  .join(" ")
                  .toLowerCase()
                  .includes(search.toLowerCase()) &&
                (!priority || priority === o.priority) &&
                (!ship || ship === o.ship_date) &&
                (state !== "Отменены" || o.cancelled) &&
                (state !== "Нехватка" || o.need?.unplanned_pcs),
          )
          .sort(
            (a, b) => (asc ? 1 : -1) * a.ship_date.localeCompare(b.ship_date),
          )
      : [];
  const activeOrder = onPlan
    ? visibleOrders.find((o) => o.order_id === selectedJob?.order_id)
    : (visibleOrders.find((o) => o.order_id === picked) ??
      visibleOrders.find((o) => o.issue) ??
      visibleOrders[0]);
  const selectedId = activeOrder?.order_id;
  // При переходе из карточки станка его ID остаётся для возврата, но выделяем весь заказ.
  function relatedJob(job: Result["jobs"][number]) {
    if (activeOrder) return job.order_id === activeOrder.order_id;
    if (machine) return job.machine_id === machine.machine_id;
    return undefined;
  }
  useEffect(() => {
    if (!mobile && panel && selectedId) {
      const row = document.querySelector<HTMLElement>(
        '[data-table="Позиция"] tr[aria-selected="true"]',
      );
      const box = row?.closest(".scroll");
      if (row && box) {
        const y =
          row.getBoundingClientRect().top - box.getBoundingClientRect().top;
        if (y < 45 || y + row.offsetHeight > box.clientHeight)
          box.scrollTop += y - box.clientHeight / 2;
      }
    }
  }, [selectedId, asc, panel, mobile]);
  const inspector =
    machine && i && !activeOrder ? (
      <MachineInspector
        lockTools={lockTools}
        key={machineId + day}
        machine={machine}
        inputs={i}
        day={day}
        result={blocked ? undefined : result}
        close={closeInspector}
        select={(id) => locateJob(id, true)}
      />
    ) : (
      activeOrder && (
        <OrderInspector
          lockTools={lockTools}
          row={activeOrder}
          rows={visibleOrders}
          stale={blocked}
          locate={locateJob}
          jobId={selectedJob?.job_id}
          backToMachine={machine ? () => setJobId("") : undefined}
          openOrder={onPlan ? () => jump(activeOrder.order_id) : undefined}
          select={
            onPlan
              ? (o) =>
                  inspectJob(
                    scheduled.find((j) => j.order_id === o.order_id)!.job_id,
                  )
              : selectOrder
          }
          close={closeInspector}
          navigate={(p) => {
            setDrawer(false);
            if (p === "materials") searchMaterials(activeOrder.sku);
            route(p);
          }}
        />
      )
    );
  const shift = (n: number) =>
    changeDate(Math.max(0, Math.min(dates.length - 1, offset + n)));
  const calendar = (
    <div className="filterField calendarField">
      <label htmlFor="schedule-date">Дата смены</label>
      <div className="group">
        <button aria-label="Назад" disabled={!offset} onClick={() => shift(-1)}>
          <ChevronLeft />
        </button>
        <select
          id="schedule-date"
          aria-label="Дата смены"
          value={offset}
          onChange={(e) => changeDate(+e.target.value)}
        >
          {dates.map((d, j) => (
            <option key={d} value={j}>
              {date(d)} {d.slice(0, 4)}
            </option>
          ))}
        </select>
        <button
          aria-label="Вперёд"
          disabled={offset >= dates.length - 1}
          onClick={() => shift(1)}
        >
          <ChevronRight />
        </button>
      </div>
    </div>
  );
  const machines =
    i?.machines
      .filter((m) => !area || m.area === area)
      .sort(
        (a, b) =>
          a.area.localeCompare(b.area, "ru") ||
          a.machine_id.localeCompare(b.machine_id, "ru", { numeric: true }),
      ) ?? [];

  const [staffView, setStaffView] = useState("day");
  const [materialSearch, searchMaterials] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const quickShortage = state === "Нехватка" && !blocked && !!result && !mobile;
  const filterCount = [ship, priority, quickShortage ? "" : state].filter(
    Boolean,
  ).length;
  const summary =
    conflicts.find((c) => c.severity === "blocking") ?? conflicts[0];
  const hireTotal =
    result?.hires.reduce((n, h) => n + h.people.men + h.people.women, 0) ?? 0;
  const lastAbsence = [...changes]
    .reverse()
    .find((c) => c.op === "put_absence")?.value;
  const absentTeam = i?.teams.find((t) => t.team_id === lastAbsence?.team_id);
  const staffing =
    lastAbsence &&
    absentTeam &&
    preview?.result.staff.find(
      (t) =>
        t.area === absentTeam.area &&
        t.start.startsWith(lastAbsence.date) &&
        t.shift.split(" ")[0] === absentTeam.shift.split(" ")[0],
    );
  const lastOrder = [...changes].reverse().find((c) => c.op === "put_order");
  const workingPage =
    page !== "history" && page !== "imports" && page !== "catalog";
  const dayJobs =
    result?.jobs.filter(
      (j) => j.start.startsWith(day) && (!area || j.area === area),
    ) ?? [];
  const hasSupplies = Boolean(i?.supplies.length);
  const selectionDay = daily ? day : "";
  useEffect(() => {
    pickJobs(undefined);
  }, [page, area, selectionDay, result]);
  const selection = {
    active: !!pickedJobs,
    replace: (jobs: Job[]) => {
      closeInspector();
      pickJobs(jobs.length ? jobs : undefined);
    },
    jobs: pickedJobs ?? [],
    toggle: (job: Job) => {
      closeInspector();
      pickJobs((old) =>
        old?.includes(job)
          ? old.length === 1
            ? undefined
            : old.filter((j) => j !== job)
          : [...(old ?? []), job],
      );
    },
  };
  const unmatched =
    i?.locks.filter(
      (l) => !result?.jobs.some((j) => j.locked && sameSlot(l, j)),
    ) ?? [];
  const quickActions = (
    <>
      <button
        className="lockFilter"
        aria-pressed={onlyLocked}
        onClick={() => {
          setOnlyLocked(!onlyLocked);
          pickJobs(undefined);
          closeInspector();
        }}
      >
        <LockMark />
        Только закреплённые
      </button>
      {canMove && selection.jobs.length > 0 && (
        <LockActions jobs={selection.jobs} apply={changeLocks} />
      )}
      {write && unmatched.length > 0 && (
        <details className="quickMenu pendingLocks">
          <summary>Вне графика ({unmatched.length})</summary>
          <div>
            {unmatched.map((x, k) => (
              <button
                key={k}
                onClick={() =>
                  change([
                    { op: "set_locks", value: i!.locks.filter((y) => y !== x) },
                  ])
                }
              >
                Снять · {x.order_id} · {x.machine_id} · {date(x.start)}{" "}
                {time(x.start)}
              </button>
            ))}
          </div>
        </details>
      )}
      {write && (
        <>
          {canMove && (
            <button
              className="selectJobs"
              aria-pressed={selection.active}
              title="Потяните рамку с пустого места или выберите задания щелчком. Ctrl / ⌘ добавляет и исключает задания."
              onClick={() => {
                closeInspector();
                pickJobs(selection.active ? undefined : []);
              }}
            >
              {selection.active
                ? "Снять выделение (" + selection.jobs.length + ")"
                : "Выбрать задания"}
            </button>
          )}
          <details
            className="quickMenu"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget))
                e.currentTarget.open = false;
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.currentTarget.open = false;
                e.currentTarget.querySelector("summary")?.focus();
              }
            }}
          >
            <summary aria-label="Добавить в план">
              <Plus />
              Добавить
              <ChevronDown />
            </summary>
            <div
              onClick={(e) => {
                if ((e.target as Element).closest("button")) {
                  const menu = e.currentTarget.closest("details");
                  if (menu) {
                    menu.open = false;
                    menu.querySelector("summary")?.focus();
                  }
                }
              }}
            >
              {actions("Простой")}
              {actions("Закрепление")}
              {actions("Невыход")}
            </div>
          </details>
        </>
      )}
    </>
  );
  const dayMachines = new Set(dayJobs.map((j) => j.machine_id)).size;
  const issueButton = page !== "orders" && summary && !blocked && (
    <button
      className={"issue " + (summary.severity === "blocking" ? "blocking" : "")}
      aria-expanded={warn}
      onClick={() => showWarn(!warn)}
    >
      <TriangleAlert />
      <span>
        {summary.severity === "blocking"
          ? "Блокирует план: "
          : "Предупреждение: "}
        {summary.order_id && <b>{summary.order_id} · </b>}
        {summary.message}
        {summary.missing != null &&
          summary.unit &&
          " (" +
            fmt(summary.missing) +
            " " +
            {
              pcs: "шт.",
              people: "чел.",
              min: "мин",
              kg: "кг",
            }[summary.unit] +
            ")"}
      </span>
      <strong>
        {warn
          ? "Свернуть"
          : conflicts.length > 1
            ? "Все замечания (" + conflicts.length + ")"
            : "Подробнее"}
      </strong>
    </button>
  );
  const sourceBar = (
    <header>
      {mobile && (
        <button
          ref={menuButton}
          className="menuToggle"
          aria-label="Открыть навигацию"
          aria-expanded={mobileMenu}
          aria-controls="navigation"
          onClick={() => setMobileMenu(true)}
        >
          <Menu />
        </button>
      )}
      <button
        className="source"
        aria-label={book?.filename ?? "Выбрать книгу"}
        onClick={() => route("imports")}
        title={book?.filename}
      >
        <FileSpreadsheet />
        <span>{book?.filename ?? "Выбрать книгу"}</span>
      </button>
      <div className="spacer" />
      {book && workingPage && page !== "settings" && (
        <span className="asOf">
          Расчёт на {date(config.asOf)} в {time(config.asOf)}
        </span>
      )}
    </header>
  );
  if (!known) {
    const sample = previewCode(page);
    return (
      <Fault
        code={sample ?? "404"}
        preview={!!sample}
        home={() => route("schedule")}
      />
    );
  }
  if (unavailable && !base)
    return <Fault {...unavailable} retry={loadWorkspace} />;
  return (
    <div className={mobileMenu ? "layout menuOpen" : "layout"}>
      <a className="skipLink" href="#workspace">
        К содержимому
      </a>
      {mobileMenu && mobile && (
        <button
          className="navBackdrop"
          aria-label="Закрыть навигацию"
          tabIndex={-1}
          onClick={dismissMenu}
        />
      )}
      <aside
        ref={navigation}
        id="navigation"
        aria-label="Основная навигация"
        inert={mobile && !mobileMenu}
      >
        <div className="brand">
          <Mark />
          <strong>Планирование</strong>
          <button
            className="mobileClose"
            aria-label="Закрыть меню"
            onClick={dismissMenu}
          >
            <X />
          </button>
        </div>
        <div className="navLabel">Рабочее пространство</div>
        {nav.map(([p, title, Icon]) => (
          <button
            key={p}
            disabled={!base && p !== "imports" && p !== "catalog"}
            data-nav={p}
            className={p === page ? "active" : ""}
            title={title}
            aria-label={title}
            aria-current={page === p ? "page" : undefined}
            onClick={() => route(p)}
          >
            <Icon />
            <span>{title}</span>
          </button>
        ))}
        <Onboarding session={user}
          userId={user.user.id}
          page={page}
          route={route}
          onOpen={() => setMobileMenu(false)}
        />
        {!mobile && sourceBar}
        <button
          data-nav="settings"
          title="Настройки"
          aria-current={page === "settings" ? "page" : undefined}
          className={page === "settings" ? "active" : ""}
          onClick={() => route("settings")}
        >
          <Settings2 />
          <span>Настройки</span>
        </button>
        <footer>
          <div className="userInitial" aria-hidden="true">
            {user.user.login.slice(0, 1)}
          </div>
          <span>
            {user.user.login}
            <small>
              {
                {
                  planner: "Планировщик",
                  admin: "Администратор",
                  viewer: "Просмотр",
                }[user.user.role]
              }
            </small>
          </span>
          {user.session_id && <Account user={user} exit={logout} />}
          <button
            aria-label="Выйти"
            onClick={() =>
              discard() &&
              run(async () => {
                await get("/auth/logout", {});
                logout();
              })
            }
          >
            <LogOut />
          </button>
        </footer>
      </aside>
      <main id="workspace" tabIndex={-1} inert={mobile && mobileMenu}>
        {mobile && sourceBar}
        <Appearance
          active={page === "settings"}
          training={<OnboardingSettings userId={user.user.id} />}
        />
        {page !== "settings" && (
          <div
            className={
              page === "orders"
                ? "orderFrame"
                : onPlan && inspector && !mobile
                  ? "orderFrame scheduleFrame"
                  : "pageFrame"
            }
          >
            <section
              inert={busy}
              data-page={page}
              data-columns={columns}
              data-paired={
                (!!inspector && (panel || onPlan) && !mobile) || undefined
              }
            >
              <div className="line titleRow">
                <div>
                  <h1>{nav.find((x) => x[0] === page)?.[1]}</h1>
                  {book && workingPage && (
                    <div className="context">
                      <span>
                        <CalendarDays />
                        {date(config.start)} – {date(dates.at(-1)!)}{" "}
                        {config.start.slice(0, 4)}
                      </span>
                      <span
                        className={dirty ? "planState unsaved" : "planState"}
                      >
                        {dirty
                          ? "Есть изменения"
                          : preview
                            ? "Предпросмотр"
                            : plan
                              ? "Версия " + plan.version
                              : "Не рассчитано"}
                      </span>
                      {result?.status === "partial" && !blocked && !summary && (
                        <span className="partialState">Неполный расчёт</span>
                      )}
                      {(old || viewer) && <span>Только чтение</span>}
                    </div>
                  )}
                </div>
                {base && workingPage && (
                  <div className="actions">
                    {write && (
                      <>
                        {(page === "schedule" || page === "orders") && (
                          <button data-guide="create" onClick={() => modify()}>
                            <Plus />
                            Новый заказ
                          </button>
                        )}
                        <button
                          title="Параметры"
                          aria-label="Параметры"
                          onClick={() => edit("Параметры")}
                        >
                          <SlidersHorizontal />
                        </button>
                        {!demo && write && (
                          <button
                            disabled={busy}
                            onClick={() =>
                              void run(() => scenarios(changes, config))
                            }
                          >
                            Что изменится?
                          </button>
                        )}
                        {dirty && (
                          <button
                            onClick={() =>
                              discard() && run(() => open(book!, plan?.plan_id))
                            }
                          >
                            Сбросить
                          </button>
                        )}
                        <button data-guide="check"
                          onClick={() =>
                            run(() =>
                              calculate(
                                book!,
                                config,
                                plan?.version ?? 0,
                                changes,
                              ),
                            )
                          }
                          className="primary"
                        >
                          <RefreshCw />
                          Пересчитать
                        </button>
                        <button
                          disabled={!preview || retry !== undefined}
                          onClick={() => edit("Сохранить версию")}
                        >
                          <Save />
                          Сохранить
                        </button>
                      </>
                    )}
                    {plan && (
                      <button
                        title="Скачать сохранённую версию"
                        onClick={() => download(plan)}
                      >
                        <Download />
                        Excel v{plan.version}
                      </button>
                    )}
                  </div>
                )}
              </div>
              {page === "schedule" && i && (
                <div className="planOverview">
                  {" "}
                  <dl
                    className="planSummary"
                    aria-label="Сводка производственного плана"
                  >
                    <div>
                      <dt>К выпуску</dt>
                      <dd>
                        {result && !blocked
                          ? fmt(
                              result.needs.reduce(
                                (sum, n) => sum + n.produce_pcs,
                                0,
                              ),
                            ) + " шт."
                          : "–"}
                      </dd>
                    </div>
                    <div>
                      <dt>
                        Заказов<span> в работе</span>
                      </dt>
                      <dd>{i.orders.filter((o) => !o.cancelled).length}</dd>
                    </div>
                    <div>
                      <dt>
                        Станков<span> на {date(day)}</span>
                      </dt>
                      <dd>
                        {result && !blocked
                          ? dayMachines + " из " + machines.length
                          : "–"}
                      </dd>
                    </div>
                    {(!summary || blocked) && (
                      <div>
                        <dt>Замечания к плану</dt>
                        <dd>
                          {blocked
                            ? "нужен пересчёт"
                            : !result
                              ? "не рассчитано"
                              : conflicts.length}
                        </dd>
                      </div>
                    )}
                  </dl>
                  {issueButton}
                </div>
              )}
              {page === "schedule" && i && (
                <PlanTools inputs={i} result={blocked ? undefined : result} write={write && !busy} live={!demo}
                  launch={(tool,mode,target)=>{
                    setTool(tool);
                    fail("");
                    setSourceLine(undefined);
                    setOrder(target);
                    edit(mode);
                  }}
                  jump={jump}
                  navigate={(destination,issue)=>{
                    route(destination);
                    if(destination==="staff") setStaffView("day");
                    if(destination==="materials") searchMaterials(i.orders.find(o=>o.order_id===issue.order_id)?.sku ?? "");
                    if(destination==="schedule"){
                      filter(issue.area ?? "");
                      showWarn(true);
                    }
                  }}
                />
              )}
              {offline && (
                <div role="alert" className="notice">
                  Нет связи. Показаны последние данные. Запись недоступна.
                </div>
              )}
              {retry !== undefined && write && (
                <button onClick={() => run(() => save(retry))}>
                  Повторить сохранение с прежним ключом и заметкой
                </button>
              )}
              {conflict && book && (
                <div className="notice">
                  Сохранена другая версия. Черновик остался на экране.
                  <button
                    onClick={() =>
                      run(async () => {
                        const { items } = await get<{ items: Summary[] }>(
                          "/plans?dataset_id=" + byId(book.dataset_id),
                        );
                        setHistory(items);
                        review(
                          await get<Plan>("/plans/" + byId(items[0].plan_id)),
                        );
                      })
                    }
                  >
                    Сверить версию
                  </button>
                </div>
              )}
              {latest && book && base && (
                <div className="card editor">
                  <h2>
                    Версия {latest.version} · {latest.author}
                  </h2>
                  <p>
                    Перенос заменит показанные записи целиком. После переноса
                    потребуется пересчёт.
                  </p>
                  <Grid
                    heads={["Правка", "На сервере", "Черновик"]}
                    rows={changes.map((c) => [
                      c.op,
                      JSON.stringify(currentValue(latest.inputs, c)) ??
                        "Нет записи",
                      JSON.stringify(c.value),
                    ])}
                  />
                  <button
                    onClick={() => {
                      setBase(latest.inputs);
                      setPlan(latest);
                      setBook({ ...book, latest_version: latest.version });
                      stale(false);
                      review(undefined);
                      setPreview(undefined);
                    }}
                  >
                    Перенести правки без сохранения
                  </button>
                </div>
              )}
              {issues.length > 0 && (
                <Grid
                  heads={["Лист", "Строка", "Столбец", "Поле", "Проблема"]}
                  rows={issues.map((i) => [
                    i.sheet,
                    i.row,
                    i.column,
                    i.path,
                    i.message,
                  ])}
                />
              )}
              {error && (
                <div role="alert" className="notice">
                  {error}
                  <button
                    aria-label="Закрыть сообщение"
                    onClick={() => fail("")}
                  >
                    <X />
                  </button>
                </div>
              )}
              {staffing && (page === "staff" || page === "schedule") && (
                <div className="workFeedback" role="status">
                  <strong>
                    {staffing.area} · {date(staffing.start)} ·{" "}
                    {time(staffing.start)}–{time(staffing.end)}
                  </strong>
                  <span>Выйдут {people(staffing.own)}</span>
                  {!!(staffing.incoming.men + staffing.incoming.women) && (
                    <span>Перевести {people(staffing.incoming)}</span>
                  )}
                  <strong>
                    {staffing.hired.men + staffing.hired.women
                      ? "Нанять " + people(staffing.hired)
                      : "Наём не запланирован"}
                  </strong>
                  {!!(staffing.missing.men + staffing.missing.women) && (
                    <strong>Не хватает {people(staffing.missing)}</strong>
                  )}
                </div>
              )}
              {workingPage &&
                lastOrder &&
                (page === "orders" || page === "schedule") && (
                  <div className="workFeedback" role="status">
                    <span>
                      Заказ <strong>{lastOrder.value.order_id}</strong> ·{" "}
                      {lastOrder.value.cancelled
                        ? "отменён"
                        : fmt(lastOrder.value.qty) + " шт."}{" "}
                      · черновик{preview ? " рассчитан" : ""}. Чтобы оставить
                      изменения, сохраните версию.
                    </span>
                    <button
                      className="link"
                      onClick={() => jump(lastOrder.value.order_id)}
                    >
                      Показать заказ
                    </button>
                  </div>
                )}
              {!blocked &&
                result &&
                (page === "schedule" ||
                  page === "staff" ||
                  page === "orders") &&
                (hireTotal > 0 || result.transfers.length > 0) && (
                  <div className="workFeedback" role="status">
                    {hireTotal > 0 && (
                      <>
                        <strong>Требуется наём</strong>
                        <span>
                          За период · {hireTotal} чел.-смен. Заявка не
                          отправлена.
                        </span>
                        <button
                          className="link"
                          onClick={() => {
                            setStaffView("hire");
                            if (page !== "staff") route("staff");
                          }}
                        >
                          Открыть заявку
                        </button>
                      </>
                    )}
                    {result.transfers.length > 0 && (
                      <button
                        className="link"
                        onClick={() => {
                          setStaffView("transfer");
                          if (page !== "staff") route("staff");
                        }}
                      >
                        Предложенные переводы · {result.transfers.length}
                      </button>
                    )}
                  </div>
                )}
              {book?.warnings.map((w, j) => (
                <p key={j} className="notice">
                  {describe(w)}
                </p>
              ))}
              {base &&
                !result &&
                !blocked &&
                page !== "imports" &&
                page !== "catalog" && (
                  <p className="notice">
                    Данные загружены.{" "}
                    {viewer
                      ? "Ожидается сохранённая версия."
                      : "Проверьте даты в параметрах и нажмите «Пересчитать». Чтобы добавить заказ вручную, откройте «Заказы» → «Новый заказ»."}
                  </p>
                )}
              {blocked && (
                <div className="notice">
                  Изменения в черновике. Нажмите «Пересчитать».{" "}
                  {result
                    ? "Показаны предыдущие результаты."
                    : "Нет актуального результата."}
                </div>
              )}
              {comparison && (
                <Impact
                  data={comparison}
                  close={() => setComparison(undefined)}
                  choose={(p) => {
                    setTool(undefined); edit(undefined);
                    review(undefined);
                    setChanges(comparison.list);
                    setConfig(comparison.config);
                    setPreview(p);
                    setRetry(undefined);
                    stale(false);
                    saveKey.current = crypto.randomUUID();
                    setComparison(undefined);
                    move(0);
                    route("schedule");
                  }}
                />
              )}
              {page === "catalog" && (
                <Directory
                  user={user}
                  readOnly={viewer || offline || limited}
                />
              )}
              {page === "imports" && (
                <>
                  {!books.length && !viewer && !monthly && (
                    <p>
                      Загрузите заказы или помесячный план. Станки, нормы и
                      бригады берутся из справочника.
                    </p>
                  )}
                  {!viewer && (
                    <label
                      className="drop"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (!demo) {
                          receive(Array.from(e.dataTransfer.files));
                          chooseFile(e.dataTransfer.files[0]);
                        } else if (e.dataTransfer.files.length === 1)
                          chooseFile(e.dataTransfer.files[0]);
                        else fail("Выберите один файл");
                      }}
                    >
                      <FileUp size={40} />
                      <b>
                        {pendingFile
                          ? "Выбрать другую книгу"
                          : "Перетащите книгу Excel"}
                      </b>
                      <span className="pick">Выбрать файл</span>
                      <small>
                        Заказы, накладные, месячные планы, сменная книга · до 10
                        МиБ на файл
                        {demo
                          ? " · Для демо используйте обезличенный образец"
                          : ""}
                      </small>
                      <input
                        type="file"
                        multiple={!demo}
                        accept={demo ? ".xlsx" : ".xls,.xlsx"}
                        disabled={offline || limited}
                        onChange={(e) => {
                          receive(Array.from(e.target.files ?? []));
                          chooseFile(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  )}
                  {!demo && !viewer && (
                    <Incoming
                      user={user}
                      files={pendingFile ? incoming : []}
                      disabled={offline || limited || busy}
                      clear={() => chooseFile(undefined)}
                      standard={upload}
                      ready={async (b) => {
                        if (!discard()) return;
                        setBooks([
                          b,
                          ...books.filter((x) => x.dataset_id !== b.dataset_id),
                        ]);
                        await open(b, undefined, true);
                        route("schedule");
                      }}
                    />
                  )}
                  {pendingFile && (
                    <div className="actions pendingUpload">
                      <span>
                        {incoming.length > 1
                          ? incoming.length + " файлов"
                          : pendingFile.name}{" "}
                        ·{" "}
                        {fmt(
                          (incoming.length > 1
                            ? incoming.reduce((sum, f) => sum + f.size, 0)
                            : pendingFile.size) / 1024,
                        )}{" "}
                        КБ
                      </span>
                      <button
                        className={demo ? "primary" : ""}
                        title="Отдельный просмотр месячной или сменной книги"
                        disabled={offline || limited || incoming.length > 1}
                        onClick={() => {
                          upload(pendingFile);
                          chooseFile(undefined);
                        }}
                      >
                        Загрузить книгу
                      </button>
                      {!demo && incoming.length === 1 && (
                        <small>
                          Только для сменной книги или просмотра без расчёта
                        </small>
                      )}
                      <button onClick={() => chooseFile(undefined)}>
                        Убрать файл
                      </button>
                    </div>
                  )}
                  {uploadName && !pendingFile && <small>{uploadName}</small>}
                  {uploadKey.current && error && (
                    <button onClick={() => upload(uploadKey.current!.file)}>
                      Повторить отправку
                    </button>
                  )}
                  {monthly && (
                    <MonthlyView
                      key={monthly.name}
                      plan={monthly}
                      close={() => setMonthly(undefined)}
                      create={
                        i && write
                          ? (x) => {
                              setSourceLine(x);
                              setOrder(undefined);
                              route("orders");
                              edit("Заказ");
                            }
                          : undefined
                      }
                    />
                  )}
                  <h2>Загруженные книги</h2>
                  <Grid
                    heads={[
                      "Книга",
                      "Загружена",
                      "SKU",
                      "Заказы",
                      "Бригады",
                      "Версия плана",
                    ]}
                    empty="Загруженных книг пока нет"
                    rows={books.map((b) => [
                      <button
                        className="link"
                        onClick={() =>
                          discard() &&
                          run(async () => {
                            await open(b);
                            route("orders");
                          })
                        }
                      >
                        {b.filename}
                      </button>,
                      date(b.created_at),
                      b.counts.skus,
                      b.counts.orders,
                      b.counts.teams,
                      b.latest_version || "Без версии",
                    ])}
                  />
                </>
              )}
              {i && page !== "imports" && page !== "catalog" && (
                <>
                  {result &&
                    workingPage &&
                    ((page !== "schedule" && summary && !blocked) ||
                      (page === "orders" && !blocked) ||
                      result.diff.length > 0) && (
                      <div className="reviewLine">
                        {page === "orders" && !blocked && (
                          <>
                            <button
                              className="orderTab"
                              aria-pressed={
                                !state && !search && !priority && !ship
                              }
                              onClick={() => {
                                status("");
                                find("");
                                rank("");
                                shipping("");
                              }}
                            >
                              Все <span>{i.orders.length}</span>
                            </button>
                            <button
                              className="orderTab"
                              aria-pressed={state === "Нехватка"}
                              onClick={() => status("Нехватка")}
                            >
                              Вне плана{" "}
                              <span>
                                {
                                  result.needs.filter(
                                    (n) => n.unplanned_pcs > 0,
                                  ).length
                                }
                              </span>
                            </button>
                          </>
                        )}
                        {page === "orders" && summary && !blocked && (
                          <button
                            className="link orderIssues"
                            aria-expanded={warn}
                            onClick={() => showWarn(!warn)}
                          >
                            <TriangleAlert /> {warn ? "Свернуть" : "Замечания"}{" "}
                            ({conflicts.length})
                          </button>
                        )}
                        {page !== "schedule" && issueButton}
                        {result.diff.length > 0 && (
                          <button
                            className="link"
                            aria-expanded={compare}
                            onClick={() => showDiff(!compare)}
                          >
                            <ArrowRightLeft />
                            {compare ? "Скрыть изменения" : "Изменения"} (
                            {result.diff.length})
                          </button>
                        )}
                      </div>
                    )}
                  {warn && summary && !blocked && workingPage && (
                    <Grid
                      heads={[
                        "Заказ",
                        "Участок",
                        "Причина",
                        "Нехватка",
                        "Действие",
                      ]}
                      rows={conflicts.map((c) => [
                        c.order_id ? (
                          <button onClick={() => jump(c.order_id!)}>
                            {c.order_id}
                          </button>
                        ) : (
                          "–"
                        ),
                        [c.area, c.machine_id].filter(Boolean).join(" · "),
                        <>
                          <b
                            className={
                              c.severity === "blocking"
                                ? "conflictBlocking"
                                : "conflictWarning"
                            }
                          >
                            {c.severity === "blocking"
                              ? "Блокирует"
                              : "Предупреждение"}
                          </b>{" "}
                          · {c.message}
                        </>,
                        c.unit
                          ? fmt(c.missing) +
                            " " +
                            ({
                              pcs: "шт.",
                              people: "чел.",
                              min: "мин",
                              kg: "кг",
                            }[c.unit ?? "pcs"] ?? "")
                          : "–",
                        c.action,
                      ])}
                    />
                  )}
                  {workingPage &&
                    compare &&
                    (result?.diff.length ? (
                      <Grid
                        heads={["Объект", "Было", "Стало"]}
                        rows={result.diff.map((d) => [
                          d.key,
                          d.before ?? "–",
                          d.after ?? "–",
                        ])}
                      />
                    ) : (
                      <p>
                        Нет отличий. Для сравнения сохраните исходный вариант и
                        измените условия.
                      </p>
                    ))}
                  {page === "schedule" && (
                    <>
                      <div className="card scheduleBoard">
                        <div className="toolbar">
                          <h2>Загрузка станков</h2>
                          {write && (
                            <GraphHistory
                              steps={steps}
                              index={stepIndex}
                              enabled={
                                canMove && validHistory && !mode && !popup
                              }
                              go={restoreStep}
                            />
                          )}
                          <Segmented value={daily}>
                            <button
                              aria-pressed={daily}
                              onClick={() => changeMode(true)}
                            >
                              День
                            </button>
                            <button
                              aria-pressed={!daily}
                              onClick={() => changeMode(false)}
                            >
                              По датам
                            </button>
                          </Segmented>
                          <div className="spacer" />
                          <label className="filterField">
                            <span>Участок</span>
                            <select
                              aria-label="Участок"
                              value={area}
                              onChange={(e) => {
                                setJobId("");
                                filter(e.target.value);
                              }}
                            >
                              <option value="">Все участки</option>
                              {[...new Set(i.machines.map((m) => m.area))].map(
                                (a) => (
                                  <option key={a}>{a}</option>
                                ),
                              )}
                            </select>
                          </label>
                          {calendar}
                        </div>
                        {popup}
                        {!daily && (
                          <div className="actions quick">{quickActions}</div>
                        )}
                        {daily ? (
                          <Timeline
                            locks={lockTools}
                            selection={selection}
                            movable={movable}
                            relocate={relocate}
                            asOf={local(config.asOf)}
                            locateTick={locateTick}
                            relatedJob={relatedJob}
                            picked={selectedJob?.job_id ?? ""}
                            inspect={(id) =>
                              inspectJob(
                                id || (mobile && showChart ? jobId : ""),
                              )
                            }
                            key={day + area}
                            actions={quickActions}
                            day={day}
                            machines={machines}
                            inputs={i}
                            result={result}
                            selected={machine?.machine_id ?? ""}
                            inspectMachine={inspectMachine}
                          />
                        ) : (
                          <DateBoard
                            dates={dates}
                            offset={offset}
                            machines={machines}
                            inputs={i}
                            result={result}
                            locks={lockTools}
                            selection={selection}
                            movable={movable}
                            relocate={relocate}
                            asOf={local(config.asOf)}
                            selectedMachine={
                              activeOrder ? undefined : machine?.machine_id
                            }
                            selectedJob={selectedJob?.job_id}
                            inspectMachine={inspectMachine}
                            inspectJob={inspectJob}
                            relatedJob={relatedJob}
                          />
                        )}{" "}
                      </div>
                      {i.outages.map((x, j) => (
                        <p key={j}>
                          {x.machine_id} · {x.reason} · {date(x.start)}{" "}
                          {time(x.start)} – {date(x.end)} {time(x.end)}{" "}
                          {write && (
                            <button
                              onClick={() =>
                                change([
                                  {
                                    op: "set_outages",
                                    value: i.outages.filter((y) => y !== x),
                                  },
                                ])
                              }
                            >
                              Восстановить
                            </button>
                          )}
                        </p>
                      ))}
                    </>
                  )}
                  {page === "orders" && (
                    <>
                      <div className="orderTools">
                        <button
                          className="link"
                          aria-label="Печать заказов"
                          title="Печать заказов"
                          onClick={() => window.print()}
                        >
                          <Printer />
                        </button>
                        {!mobile && (
                          <button
                            className="link"
                            title="Панель заказа"
                            aria-label="Панель заказа"
                            aria-pressed={panel}
                            onClick={() => setPanel(!panel)}
                          >
                            <PanelRight />
                          </button>
                        )}
                        <div className="queryField">
                          <Search aria-hidden="true" />
                          <input
                            type="search"
                            aria-label="Поиск заказов"
                            placeholder="Заказ, клиент, SKU"
                            value={search}
                            onChange={(e) => find(e.target.value)}
                          />
                        </div>
                        <button
                          className="filterToggle"
                          aria-expanded={filtersOpen}
                          aria-controls="orderFilters"
                          onClick={() => setFiltersOpen(!filtersOpen)}
                        >
                          <ListFilter />
                          Фильтры{filterCount > 0 && " · " + filterCount}
                        </button>
                        <Segmented value={columns}>
                          {[
                            ["main", "Обзор"],
                            ["supply", "Расчёт"],
                            ["all", "Все столбцы"],
                          ].map(([key, title]) => (
                            <button
                              key={key}
                              aria-pressed={columns === key}
                              onClick={() => setColumns(key)}
                            >
                              {title}
                            </button>
                          ))}
                        </Segmented>
                      </div>
                      <div
                        className="orderFilters"
                        hidden={!filtersOpen}
                        id="orderFilters"
                      >
                        <label>
                          Отгрузка
                          <input
                            aria-label="Отгрузка"
                            type="date"
                            value={ship}
                            onChange={(e) => shipping(e.target.value)}
                          />
                        </label>
                        <label>
                          Приоритет
                          <select
                            aria-label="Приоритет"
                            value={priority}
                            onChange={(e) => rank(e.target.value)}
                          >
                            <option value="">Все приоритеты</option>
                            {Object.entries(priorities).map(([k, v]) => (
                              <option key={k} value={k}>
                                {v}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Статус
                          <select
                            value={state}
                            aria-label="Статус"
                            onChange={(e) => status(e.target.value)}
                          >
                            <option value="">Все статусы</option>
                            <option>Отменены</option>
                            <option>Нехватка</option>
                          </select>
                        </label>
                      </div>
                      {(search || filterCount > 0) && (
                        <div className="filterState">
                          <span>
                            {[
                              search && "Поиск «" + search + "»",
                              ship && "Отгрузка " + date(ship),
                              priority &&
                                priorities[priority as keyof typeof priorities],
                              state,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                          <button
                            className="link"
                            onClick={() => {
                              find("");
                              shipping("");
                              rank("");
                              status("");
                            }}
                          >
                            Сбросить фильтры
                          </button>
                        </div>
                      )}
                      <Grid
                        heads={[
                          "Заказ",
                          "Позиция",
                          "Клиент",
                          "Приоритет",
                          "Отгрузка",
                          "Заказано",
                          "ГП",
                          "Выделено",
                          "К выпуску",
                          "Паллеты",
                          "Минуты",
                          "Плёнка, кг",
                          "Осталось, кг",
                          "Не размещено",
                          "Назначения",
                          "Комментарий",
                        ]}
                        empty={
                          search || filterCount
                            ? "Нет заказов по этим условиям. Измените поиск или сбросьте фильтры."
                            : "Заказов в этой книге нет"
                        }
                        ledger={{
                          group: columns === "main" && !mobile,
                          orders: visibleOrders,
                          selected: panelOpen
                            ? activeOrder?.order_id
                            : undefined,
                          pick: selectOrder,
                          sort: () => setAsc(!asc),
                          asc,
                        }}
                        rows={visibleOrders.flatMap((o) => {
                          const n = o.need;
                          return [
                            [
                              <button
                                className="link"
                                disabled={!write}
                                onClick={() => modify(o)}
                              >
                                {o.order_id}
                                {o.cancelled ? " · Отменён" : ""}
                              </button>,
                              <>
                                <button
                                  className="orderName"
                                  onClick={() => selectOrder(o)}
                                  title={"Разобрать " + o.order_id}
                                >
                                  {columns === "main" &&
                                  demo &&
                                  o.product?.name.endsWith(
                                    " (" + o.customer.split(" (")[0] + ")",
                                  )
                                    ? o.product.name.slice(
                                        0,
                                        o.product.name.lastIndexOf(" ("),
                                      )
                                    : (o.product?.name ?? o.sku)}
                                </button>
                                <small className="skuLabel">{o.sku}</small>
                                <small className="compactCustomer">
                                  {o.customer}
                                </small>
                                <small className="mobileOrderFacts">
                                  <span>
                                    Отгрузка: <b>{date(o.ship_date)}</b>
                                  </span>
                                  <span>
                                    Заказано: <b>{fmt(o.qty)} шт.</b>
                                  </span>
                                  <span
                                    className={
                                      n?.unplanned_pcs && !blocked
                                        ? "orderShortage"
                                        : ""
                                    }
                                  >
                                    {!result || blocked ? (
                                      "Нужен расчёт"
                                    ) : (
                                      <>
                                        Не размещено:{" "}
                                        <b>{fmt(n?.unplanned_pcs)} шт.</b>
                                      </>
                                    )}
                                  </span>
                                </small>
                              </>,
                              o.customer,
                              <span
                                className={"priority priority-" + o.priority}
                              >
                                {priorities[o.priority]}
                              </span>,
                              date(o.ship_date),
                              fmt(o.qty),
                              fmt(o.stock?.finished_pcs),
                              ...[
                                n?.allocated_pcs,
                                n?.produce_pcs,
                                n?.pallets,
                                n?.runtime_min,
                                n?.film_kg,
                                n?.film_left_kg,
                              ].map(fmt),
                              <span
                                className={
                                  !blocked && n?.unplanned_pcs
                                    ? "orderShortage"
                                    : "quietNumber"
                                }
                              >
                                {fmt(n?.unplanned_pcs)}
                                {columns === "main" &&
                                  !blocked &&
                                  !!n?.unplanned_pcs &&
                                  o.issue?.code === "MATERIAL_SHORTAGE" && (
                                    <small>Не хватает плёнки</small>
                                  )}
                              </span>,
                              result?.jobs
                                .filter((j) => j.order_id === o.order_id)
                                .map((j) => (
                                  <small key={j.job_id}>
                                    {j.machine_id} · {date(j.start)}{" "}
                                    {time(j.start)}–{time(j.end)} · {fmt(j.qty)}{" "}
                                    шт.
                                  </small>
                                )),
                              o.comment,
                            ],
                          ];
                        })}
                      />
                    </>
                  )}
                  {page === "materials" && (
                    <>
                      <div className="actions">
                        <div className="queryField">
                          <Search aria-hidden="true" />
                          <input
                            type="search"
                            aria-label="Поиск материалов"
                            placeholder="SKU или наименование"
                            value={materialSearch}
                            onChange={(e) => searchMaterials(e.target.value)}
                          />
                        </div>
                        <div className="spacer" />
                        {actions("Остатки", "Изменить остатки")}
                        {actions("Материалы", "Добавить тару или таблетки")}
                      </div>
                      <Grid
                        heads={[
                          "SKU",
                          "Наименование",
                          "Готовая продукция, шт.",
                          "Плёнка, кг",
                          "Расход, г/шт.",
                          ...(hasSupplies ? ["Тара и таблетки"] : []),
                        ]}
                        empty={
                          materialSearch
                            ? "Материалы не найдены. Проверьте SKU или название."
                            : "В книге нет материалов"
                        }
                        rows={i.skus
                          .filter((s) =>
                            (s.sku + " " + s.name)
                              .toLowerCase()
                              .includes(materialSearch.trim().toLowerCase()),
                          )
                          .map((s) => {
                            const t = i.stocks.find((t) => t.sku === s.sku);
                            return [
                              s.sku,
                              s.name,
                              fmt(t?.finished_pcs),
                              fmt(t?.film_kg),
                              s.film_g,
                              ...(hasSupplies
                                ? [
                                    i.supplies
                                      .filter((t) => t.sku === s.sku)
                                      .map((t, index) => (
                                        <div key={index} className="supplyLine">
                                          {kinds[t.kind]} ·{" "}
                                          {fmt(t.available_pcs)} шт.
                                          <small>
                                            Расход {fmt(t.per_unit)} на единицу
                                            {t.ready_at &&
                                              " · с " +
                                                date(t.ready_at) +
                                                " " +
                                                time(t.ready_at)}
                                          </small>
                                        </div>
                                      )),
                                  ]
                                : []),
                            ];
                          })}
                      />
                    </>
                  )}
                  {page === "staff" && (
                    <>
                      <div className="actions staffTools">
                        <Segmented value={staffView}>
                          {[
                            ["day", "Смены"],
                            ["hire", "Наём"],
                            ["transfer", "Переброски"],
                          ].map(([key, title]) => (
                            <button
                              key={key}
                              aria-pressed={staffView === key}
                              onClick={() => setStaffView(key)}
                            >
                              {title}
                            </button>
                          ))}
                        </Segmented>
                        {staffView === "day" ? (
                          <>
                            {calendar}
                            {actions("Невыход")}
                            <small>м / ж – мужчины и женщины</small>
                          </>
                        ) : (
                          <small>
                            {staffView === "hire"
                              ? "Заявка на наём"
                              : "Переводы между участками"}{" "}
                            за весь период
                          </small>
                        )}
                      </div>
                      {staffView === "day" && (
                        <Grid
                          heads={[
                            "Участок",
                            "Смена",
                            "Нужно",
                            "Свои",
                            "Отдали",
                            "Получили",
                            "Наём",
                            "Нехватка",
                          ]}
                          rows={
                            result?.staff
                              .filter((t) => t.start.startsWith(day))
                              .map((t) => [
                                t.area,
                                <>
                                  {/^\d$/.test(t.shift)
                                    ? t.shift + " смена"
                                    : t.shift.replace(/ \(.*$/, "")}
                                  <small>
                                    {time(t.start)}–{time(t.end)}
                                  </small>
                                </>,
                                people(t.required),
                                people(t.own),
                                ...[t.outgoing, t.incoming].map((p) =>
                                  p.men || p.women ? (
                                    people(p)
                                  ) : (
                                    <span
                                      className="emptyMovement"
                                      title="Нет переводов"
                                    >
                                      –
                                    </span>
                                  ),
                                ),
                                t.hired.men || t.hired.women ? (
                                  <span className="staffHire">
                                    {people(t.hired)}
                                  </span>
                                ) : (
                                  <span
                                    className="emptyMovement"
                                    title="Наём не требуется"
                                  >
                                    –
                                  </span>
                                ),
                                t.missing.men || t.missing.women ? (
                                  <strong className="staffMissing">
                                    {people(t.missing)}
                                  </strong>
                                ) : (
                                  <span className="emptyMovement">
                                    {people(t.missing)}
                                  </span>
                                ),
                              ]) ?? []
                          }
                        />
                      )}
                      {staffView === "hire" && (
                        <Grid
                          empty={
                            result
                              ? "Наём на этот период не требуется"
                              : "Рассчитайте план, чтобы увидеть заявку на наём"
                          }
                          heads={[
                            "Участок",
                            "Дата",
                            "Время",
                            "Часы",
                            "Состав",
                            "Всего",
                          ]}
                          rows={
                            result?.hires.map((t) => [
                              t.area,
                              date(t.start),
                              time(t.start) +
                                " – " +
                                time(t.end) +
                                (t.hours === 12
                                  ? " · переход во 2-ю смену"
                                  : ""),
                              t.hours,
                              people(t.people),
                              t.people.men + t.people.women,
                            ]) ?? []
                          }
                        />
                      )}
                      {staffView === "transfer" && (
                        <Grid
                          empty={
                            result
                              ? "В плане нет перебросок между участками"
                              : "Рассчитайте план, чтобы увидеть переброски"
                          }
                          heads={["Откуда", "Куда", "Период", "Состав"]}
                          rows={
                            result?.transfers.map((t) => [
                              i.teams.find((a) => a.team_id === t.from_team)
                                ?.area,
                              t.to_area,
                              date(t.start) +
                                " " +
                                time(t.start) +
                                " – " +
                                time(t.end),
                              people(t.people),
                            ]) ?? []
                          }
                        />
                      )}
                    </>
                  )}
                  {page === "history" && !history.length && (
                    <div className="blank">
                      <History aria-hidden="true" />
                      <h2>Версий пока нет</h2>
                      <p>
                        {viewer
                          ? "Здесь появятся варианты, сохранённые планировщиком."
                          : "Сохраните расчёт на странице плана, чтобы открыть его позже или скачать в Excel."}
                      </p>
                      <button onClick={() => route("schedule")}>
                        Открыть план
                        <ArrowUpRight />
                      </button>
                    </div>
                  )}
                  {page === "history" && history.length > 0 && (
                    <Grid
                      heads={["Версия", "Автор", "Дата", "Заметка", "Экспорт"]}
                      rows={history.map((p) => [
                        <button
                          onClick={() =>
                            discard() &&
                            run(async () => {
                              await open(book!, p.plan_id);
                              route("schedule");
                            })
                          }
                        >
                          Версия {p.version}
                        </button>,
                        p.author,
                        new Date(p.created_at).toLocaleString("ru", {
                          timeZone: "Europe/Volgograd",
                        }),
                        p.note || "–",
                        <button onClick={() => download(p)}>
                          <Download />
                          Скачать Excel
                        </button>,
                      ])}
                    />
                  )}
                  {mode && write && (
                    <Editor
                      tool={tool} pending={busy} serverError={error}
                      mode={mode}
                      i={i}
                      config={config}
                      date={day}
                      order={order}
                      sourceLine={sourceLine}
                      partial={result?.status === "partial"}
                      close={() => {if(!busy){setTool(undefined);edit(undefined)}}}
                      submit={(list, c, note, recalc) => {
                        if (recalc === "compare") {
                          void run(() =>
                            scenarios(mergeChanges(changes, list), c ?? config),
                          );
                          return;
                        }
                        setTool(undefined); edit(undefined);
                        if (note !== undefined) {
                          void run(() => save(note));
                          return;
                        }
                        change(list);
                        const updated = list.find((x) => x.op === "put_order");
                        if (updated) {
                          pick(updated.value.order_id);
                          find("");
                          rank("");
                          shipping("");
                          status("");
                          filter("");
                          setOnlyLocked(false);
                        }
                        if (
                          list.some(
                            (x) =>
                              x.op === "put_stock" || x.op === "put_supply",
                          )
                        )
                          searchMaterials("");
                        const absence = list.find(
                          (x) => x.op === "put_absence",
                        );
                        if (absence) {
                          move(Math.max(0, dates.indexOf(absence.value.date)));
                          setStaffView("day");
                        }
                        if (recalc)
                          void run(() =>
                            calculate(
                              book!,
                              c ?? config,
                              plan?.version ?? 0,
                              mergeChanges(changes, list),
                            ),
                          );
                        if (c) {
                          setConfig(c);
                          move(0);
                        }
                      }}
                    />
                  )}
                </>
              )}
            </section>
            {(page === "orders" || onPlan) &&
              (mobile ? (
                <Dialog
                  open={(onPlan ? !showChart : drawer) && !!inspector}
                  onClose={closeInspector}
                  aria-label={
                    machine && !activeOrder ? "Разбор станка" : "Разбор заказа"
                  }
                >
                  {inspector}
                </Dialog>
              ) : (
                (panel || onPlan) &&
                inspector && <OrderPane>{inspector}</OrderPane>
              ))}
          </div>
        )}
        {busy && (
          <div className="loading" role="status">
            <RefreshCw />
            Загрузка…
          </div>
        )}
      </main>
    </div>
  );
}
/** Выбирает только записи, которые перезапишет черновик. */
function currentValue(i: Inputs, c: Change) {
  switch (c.op) {
    case "put_order":
      return i.orders.find((o) => o.order_id === c.value.order_id);
    case "put_stock":
      return i.stocks.find((o) => o.sku === c.value.sku);
    case "put_absence":
      return i.absences.find(
        (o) => o.team_id === c.value.team_id && o.date === c.value.date,
      );
    case "put_supply":
      return i.supplies.find(
        (o) => o.sku === c.value.sku && o.kind === c.value.kind,
      );
    case "set_outages":
      return i.outages;
    case "set_settings":
      return i.settings;
    case "set_locks":
      return i.locks;
  }
}

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={client}>
    <AppBoundary>
      <App />
    </AppBoundary>
  </QueryClientProvider>,
);
