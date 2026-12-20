import {
  useState,
  useLayoutEffect,
  useRef,
  useEffect,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  LockKeyhole,
  ShieldCheck,
  X,
  Monitor,
  FileSpreadsheet,
} from "lucide-react";
import { api, Failure, type User } from "./api";
import type { components } from "./generated";
import "./account.css";

type Schema = components["schemas"];
type Status = Schema["State"];
type Tab = "Защита" | "Сессии" | "Выгрузки Excel";
const stamp = (value: string) => new Date(value).toLocaleString("ru-RU");
const errorText = (error: unknown) =>
  error instanceof Failure
    ? error.message
    : "Нет связи с сервером. Повторите попытку.";

export function CodeField({ setup = false }: { setup?: boolean }) {
  return (
    <label className="accountField">
      {setup ? "Код из приложения" : "Код входа или резервный код"}
      <input
        name="code"
        autoComplete="one-time-code"
        autoCapitalize="none"
        spellCheck={false}
        required
        pattern={setup ? "[0-9]{6}" : "[0-9]{6}|[a-fA-F0-9]{32}"}
        maxLength={setup ? 6 : 32}
      />
    </label>
  );
}

function Password() {
  return (
    <label className="accountField">
      Текущий пароль
      <input
        name="password"
        type="password"
        required
        autoComplete="current-password"
      />
    </label>
  );
}

/** Верхний слой браузера изолирует клавиатуру и перекрывает уже открытые формы без их размонтирования. */
function Modal({
  children,
  close,
}: {
  children: ReactNode;
  close?: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby="accountTitle"
      className={close ? "accountPanel" : "accountPanel locked"}
      onKeyDown={(e) => e.stopPropagation()}
      onCancel={(e) => {
        e.preventDefault();
        close?.();
      }}
    >
      {children}
    </dialog>,
    document.body,
  );
}

export function Account({ user, exit }: { user: User; exit: () => void }) {
  const [locked, setLocked] = useState(false),
    [opened, open] = useState(false),
    [totp, enable] = useState(false);
  const [busy, send] = useState(false),
    [error, fail] = useState("");
  const leave = useRef(exit);
  leave.current = exit;

  /** Только события ввода продлевают доступ. Серверный срок проверяется и после сна вкладки. */
  useEffect(() => {
    let stopped = false,
      checking = false,
      next = 0;
    let deadline = Date.now() + (user.idle_seconds ?? 900) * 1000;
    let pendingInput = false;
    function block() {
      if (stopped || locked) return;
      open(false);
      fail("");
      setLocked(true);
    }
    async function sync(touch = false) {
      if (checking || stopped) return;
      checking = true;
      const at = Date.now();
      try {
        const state = await api<Status>(
          touch ? "/auth/activity" : "/auth/status",
          user,
          touch ? {} : undefined,
        );
        if (stopped) return;
        if (state.session_id !== user.session_id) {
          location.reload();
          return;
        }
        enable(state.totp);
        deadline = at + state.remaining * 1000;
        if (deadline <= Date.now()) block();
      } catch (e) {
        if (!stopped && e instanceof Failure && e.status === 401)
          leave.current();
      } finally {
        checking = false;
      }
    }
    function input(e: Event) {
      if (locked || !e.isTrusted) return;
      const now = Date.now();
      if (now >= deadline) {
        block();
        return;
      }
      pendingInput = true;
    }
    function tick() {
      if (locked) return;
      const now = Date.now();
      if (now >= deadline) block();
      else if (pendingInput && now >= next && !checking) {
        pendingInput = false;
        next = now + 10000;
        void sync(true);
      }
    }
    function resume() {
      tick();
      void sync();
    }
    void sync();
    const poll = window.setInterval(() => void sync(), 12000),
      timer = window.setInterval(tick, 500);
    const actions = [
      "keydown",
      "pointerdown",
      "pointermove",
      "wheel",
      "touchstart",
    ];
    for (const event of actions) window.addEventListener(event, input, true);
    window.addEventListener("bionix-lock", block);
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("focus", resume);
    window.addEventListener("pageshow", resume);
    return () => {
      stopped = true;
      clearInterval(poll);
      clearInterval(timer);
      for (const event of actions)
        window.removeEventListener(event, input, true);
      window.removeEventListener("bionix-lock", block);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("focus", resume);
      window.removeEventListener("pageshow", resume);
    };
  }, [user, locked]);

  async function lock() {
    open(false);
    setLocked(true);
    fail("");
    send(true);
    try {
      await api("/auth/lock", user, {});
    } catch (e) {
      fail(errorText(e));
    } finally {
      send(false);
    }
  }
  return (
    <>
      <button
        aria-label="Безопасность"
        title="Безопасность"
        onClick={() => open(true)}
      >
        <ShieldCheck />
      </button>
      {locked ? (
        <Modal key="lock">
          <LockKeyhole />
          <h2 id="accountTitle">Рабочее место заблокировано</h2>
          <p>{user.user.login} · Черновик остаётся в этой вкладке.</p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (busy) return;
              const data = Object.fromEntries(new FormData(e.currentTarget));
              e.currentTarget.reset();
              send(true);
              fail("");
              try {
                const result = await api<Status>("/auth/unlock", user, data);
                if (result.session_id !== user.session_id) {
                  location.reload();
                  return;
                }
                setLocked(false);
              } catch (e) {
                if (e instanceof Failure && e.code === "TOTP_REQUIRED")
                  enable(true);
                fail(errorText(e));
              } finally {
                send(false);
              }
            }}
          >
            <Password />
            {totp && <CodeField />}
            <button className="primary" disabled={busy}>
              Разблокировать
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                if (
                  !confirm(
                    "Выйти? Несохранённые правки этой вкладки будут потеряны.",
                  )
                )
                  return;
                try {
                  await api("/auth/logout", user, {});
                  exit();
                } catch (e) {
                  fail(errorText(e));
                }
              }}
            >
              Выйти
            </button>
          </form>
          {error && <p role="alert">{error}</p>}
        </Modal>
      ) : (
        opened && (
          <Panel
            user={user}
            totp={totp}
            enable={enable}
            lock={lock}
            close={() => open(false)}
          />
        )
      )}
    </>
  );
}

function Panel({
  user,
  totp,
  enable,
  lock,
  close,
}: {
  user: User;
  totp: boolean;
  enable: (v: boolean) => void;
  lock: () => void;
  close: () => void;
}) {
  const [tab, select] = useState<Tab>("Защита"),
    [secret, setSecret] = useState(""),
    [codes, save] = useState<string[]>([]);
  const [devices, list] = useState<Schema["Device"][]>([]),
    [exports, show] = useState<Schema["Export"][]>([]);
  const [busy, send] = useState(false),
    [error, fail] = useState(""),
    [more, hasMore] = useState(false);
  async function run(task: () => Promise<void>) {
    if (busy) return;
    send(true);
    fail("");
    try {
      await task();
    } catch (e) {
      fail(errorText(e));
    } finally {
      send(false);
    }
  }
  async function load(before?: number) {
    const rows = await api<Schema["Export"][]>(
      "/auth/exports" + (before ? "?before=" + before : ""),
      user,
    );
    show(before ? [...exports, ...rows] : rows);
    hasMore(rows.length === 50);
  }
  function change(t: Tab) {
    select(t);
    fail("");
    list([]);
    show([]);
    hasMore(false);
    if (t === "Сессии")
      void run(async () => list(await api("/auth/sessions", user)));
    if (t === "Выгрузки Excel") void run(() => load());
  }
  return (
    <Modal
      close={() => {
        if (!busy) close();
      }}
    >
      <div className="accountTitle">
        <h2 id="accountTitle">Безопасность</h2>
        <button aria-label="Закрыть" disabled={busy} onClick={close}>
          <X />
        </button>
      </div>
      <div className="accountTabs">
        {(["Защита", "Сессии", "Выгрузки Excel"] as const).map((t) => (
          <button
            key={t}
            disabled={busy}
            aria-pressed={tab === t}
            onClick={() => change(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "Защита" && (
        <>
          <div className="accountRow">
            <div>
              <strong>{user.user.login}</strong>
              <p>
                Блокировка через {Math.ceil((user.idle_seconds ?? 900) / 60)}{" "}
                мин бездействия
              </p>
            </div>
            <button disabled={busy} onClick={lock}>
              <LockKeyhole />
              Заблокировать
            </button>
          </div>
          <h3>Двухфакторный вход · {totp ? "включён" : "выключен"}</h3>
          {codes.length > 0 ? (
            <>
              <p>
                Сохраните резервные коды отдельно. Каждый действует один раз.
                После закрытия окна они больше не появятся.
              </p>
              <div className="accountCodes">
                {codes.map((c) => (
                  <code key={c}>{c}</code>
                ))}
              </div>
              <button className="primary" onClick={() => save([])}>
                Коды сохранены
              </button>
            </>
          ) : (
            <form
              key={secret ? "confirm" : totp ? "disable" : "start"}
              onSubmit={(e) => {
                e.preventDefault();
                const body = Object.fromEntries(new FormData(e.currentTarget));
                e.currentTarget.reset();
                void run(async () => {
                  if (secret) {
                    const result = await api<{ codes: string[] }>(
                      "/auth/totp/confirm",
                      user,
                      body,
                    );
                    setSecret("");
                    save(result.codes);
                    enable(true);
                  } else if (totp) {
                    await api("/auth/totp/disable", user, body);
                    enable(false);
                  } else
                    setSecret(
                      (
                        await api<{ secret: string }>(
                          "/auth/totp/setup",
                          user,
                          body,
                        )
                      ).secret,
                    );
                });
              }}
            >
              {secret ? (
                <>
                  <p>
                    В приложении-аутентификаторе добавьте ключ вручную. Выберите
                    TOTP, 6 цифр, 30 секунд. Подтвердите в течение 10 минут.
                  </p>
                  <code className="accountSecret">{secret}</code>
                  <CodeField setup />
                </>
              ) : (
                <>
                  <p>
                    {totp
                      ? "Для отключения нужны пароль и новый код."
                      : "После подключения при входе потребуется код из приложения."}{" "}
                    Изменение защиты завершит остальные сессии.
                  </p>
                  <Password />
                  {totp && <CodeField />}
                </>
              )}
              <button disabled={busy} className="primary">
                {secret
                  ? "Подтвердить код"
                  : totp
                    ? "Отключить TOTP"
                    : "Подключить TOTP"}
              </button>
              {secret && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setSecret("");
                    fail("");
                  }}
                >
                  Начать заново
                </button>
              )}
            </form>
          )}
        </>
      )}
      {tab === "Сессии" &&
        devices.map((d) => (
          <div key={d.session_id} className="accountRow">
            <Monitor />
            <div>
              <strong>
                {d.device}
                {d.current ? " · Здесь" : ""}
              </strong>
              <p>
                Вход {stamp(d.created_at)}
                <br />
                {d.last_active
                  ? "Активность " + stamp(d.last_active)
                  : "Заблокировано"}
                <br />
                До {stamp(d.expires_at)}
              </p>
            </div>
            {!d.current && (
              <button
                disabled={busy}
                onClick={() => {
                  if (confirm("Завершить выбранную сессию?"))
                    void run(async () => {
                      await api("/auth/sessions/revoke", user, {
                        session_id: d.session_id,
                      });
                      list(devices.filter((v) => v !== d));
                    });
                }}
              >
                Завершить
              </button>
            )}
          </div>
        ))}
      {tab === "Выгрузки Excel" && (
        <>
          <p>
            Ваши файлы, сформированные сервером. Время указано для этого
            устройства.
          </p>
          {!busy && !error && !exports.length && <p>Выгрузок пока нет</p>}
          {exports.map((x) => (
            <div className="accountRow" key={x.event_id}>
              <FileSpreadsheet />
              <div>
                <strong>
                  План v{x.version} · {x.employee}
                </strong>
                <p>
                  {stamp(x.created_at)} · Набор {x.dataset_id.slice(0, 8)}
                </p>
              </div>
            </div>
          ))}
          {more && (
            <button
              disabled={busy}
              onClick={() =>
                void run(() => load(exports[exports.length - 1].event_id))
              }
            >
              Показать ещё
            </button>
          )}
        </>
      )}
      {busy && <p role="status">Обработка…</p>}
      {error && <p role="alert">{error}</p>}
    </Modal>
  );
}
