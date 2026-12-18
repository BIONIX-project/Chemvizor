import { EntryBrand } from "./Brand";
import { Machine, SceneNav } from "./Machine";
import { Component, useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { Failure, demo } from "./api";
import "./fault.css";

const messages = {
  "404": [
    "Страница не найдена",
    "Проверьте адрес или откройте план производства.",
  ],
  "403": [
    "Доступ ограничен",
    "Для этого раздела нужны дополнительные права. Обратитесь к администратору.",
  ],
  "429": [
    "Слишком много запросов",
    "Дождитесь окончания паузы и повторите запрос.",
  ],
  "500": [
    "Не удалось загрузить данные",
    "На сервере произошла ошибка. Повторите запрос или обратитесь к администратору.",
  ],
  "503": [
    "Сервис недоступен",
    "Сейчас нет ответа от сервиса планирования. Попробуйте подключиться ещё раз.",
  ],
  offline: [
    "Нет подключения",
    "Проверьте подключение к сети и повторите запрос.",
  ],
};
export type FaultCode = keyof typeof messages;
type FaultState = { code: FaultCode; delay?: number };
export function requestFault(error: unknown): FaultState {
  if (!navigator.onLine) return { code: "offline" };
  if (error instanceof Failure) {
    if (error.status === 429) return { code: "429", delay: error.retryAfter };
    if (error.status === 403) return { code: "403" };
    if (error.status === 500) return { code: "500" };
  }
  return { code: "503" };
}
export function previewCode(path: string): FaultCode | undefined {
  const id = path.replace(/^errors\//, "");
  if (demo && path.startsWith("errors/") && Object.hasOwn(messages, id))
    return id as FaultCode;
}

type Props = FaultState & {
  home?: () => void;
  retry?: () => void;
  preview?: boolean;
  crash?: boolean;
};
export function Fault({ code, delay = 0, home, retry, preview, crash }: Props) {
  const [seconds, setSeconds] = useState(delay);
  const [title, description] = messages[code];
  useEffect(() => {
    const previous = document.title;
    document.title = (crash ? "Ошибка приложения" : title) + " · BIONIX";
    return () => {
      document.title = previous;
    };
  }, [title, crash]);
  useEffect(() => {
    if (!seconds) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);
  return (
    <main className="entry fault">
      <EntryBrand />
      <div className="faultCopy">
        <div className="faultStatus">
          {code !== "offline" && !crash && "Ошибка "}
          <span className="faultNumber">
            {crash ? "Сбой" : code === "offline" ? "Офлайн" : code}
          </span>
        </div>
        <h1>{crash ? "Ошибка приложения" : title}</h1>
        <p>
          {crash
            ? "Обновите страницу, чтобы снова открыть рабочее место. Несохранённые изменения могут быть потеряны."
            : description}
        </p>
        <div className="actions">
          {retry && (
            <button className="primary" disabled={seconds > 0} onClick={retry}>
              <RefreshCw />
              {seconds > 0
                ? "Повтор через " + seconds + " с"
                : crash
                  ? "Обновить страницу"
                  : "Повторить запрос"}
            </button>
          )}
          {home && (
            <button className="primary" onClick={home}>
              <ArrowLeft />К плану производства
            </button>
          )}
        </div>
      </div>
      <Machine key={code} code={code} />
      {preview && <SceneNav current={code} />}
    </main>
  );
}

/** Сбой отрисовки не должен показывать технический стек или содержимое книги. */
export class AppBoundary extends Component<{ children: ReactNode }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  render() {
    return this.state.broken ? (
      <Fault code="500" crash retry={() => location.reload()} />
    ) : (
      this.props.children
    );
  }
}
