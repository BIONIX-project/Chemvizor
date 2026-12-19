import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { FaultCode } from "./Fault";
import "./machine.css";
export type SceneCode = FaultCode | "line";

const drawings = {
  line: ["01", "Линия упаковки"],
  "404": ["02", "Контроль упаковки"],
  "403": ["03", "Защитная заслонка"],
  "429": ["04", "Дозатор"],
  "500": ["05", "Зубчатая передача"],
  "503": ["06", "Модуль управления"],
  offline: ["07", "Кабельное соединение"],
} satisfies Record<SceneCode, [string, string]>;

const scenePages = (Object.keys(drawings) as SceneCode[]).sort((a, b) =>
  (a === "line" ? "" : a).localeCompare(b === "line" ? "" : b),
);

export function SceneNav({ current }: { current: SceneCode }) {
  return (
    <nav className="sceneNav" aria-label="Страницы с 3D-моделями">
      <span>3D-модели</span>
      {scenePages.map((id) => (
        <a
          key={id}
          href={id === "line" ? "/login" : "/errors/" + id}
          aria-current={current === id ? "page" : undefined}
          title={drawings[id][1]}
        >
          {id === "line" ? "Вход" : id === "offline" ? "Без сети" : id}
        </a>
      ))}
    </nav>
  );
}

/** При потере WebGL оставляем снимок той же модели и доступные действия. */
export function Machine({ code }: { code: SceneCode }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [paused, pause] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [scene, setScene] =
    useState<ReturnType<typeof import("./machineScene").mountMachine>>();
  useEffect(() => {
    const canvas = ref.current!;
    let closed = false;
    let model: typeof scene;
    const lost = () => {
      model?.dispose();
      model = undefined;
      setScene(undefined);
    };
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => pause(query.matches);
    query.addEventListener("change", update);
    canvas.addEventListener("webglcontextlost", lost);
    if (canvas.getContext("webgl2", { alpha: true, antialias: true })) {
      void import("./machineScene")
        .then(({ mountMachine }) => {
          if (closed) return;
          model = mountMachine(canvas, code);
          setScene(model);
        })
        .catch(() => {
          if (!closed) lost();
        });
    }
    return () => {
      closed = true;
      model?.dispose();
      canvas.removeEventListener("webglcontextlost", lost);
      query.removeEventListener("change", update);
    };
  }, [code]);
  useEffect(() => scene?.play(!paused), [scene, paused]);
  return (
    <figure className={code === "line" ? "drawing lineStage" : "drawing"}>
      <div className="machineArt" data-model={code}>
        {!scene && <img src={"/machines/" + code + ".webp"} alt="" />}
        <canvas
          ref={ref}
          aria-hidden="true"
          style={{ opacity: scene ? 1 : 0 }}
        />
      </div>
      <figcaption>
        <span>Рис. {drawings[code][0]}</span>
        {drawings[code][1]}
        {scene && (
          <button
            type="button"
            className="playControl"
            aria-label={paused ? "Включить анимацию" : "Приостановить анимацию"}
            title={paused ? "Включить анимацию" : "Приостановить анимацию"}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
        )}
      </figcaption>
    </figure>
  );
}
