import {LockMark} from "./JobLocks";
import {useJobDrag,type DragOptions} from "./useJobDrag";
import {
  Fragment,
  type ReactNode,
  type CSSProperties,
  useState,
  useLayoutEffect,
  useRef,
} from "react";
import type { Inputs, Result, Interval } from "./api";
import {
  ChevronRight,
  Check,
  ChevronLeft,
  Minus,
  Plus,
  ScanSearch,
  Sun,
  Moon,
} from "lucide-react";
type Props = DragOptions & {
  actions: ReactNode;
  day: string;
  machines: Inputs["machines"];
  inputs: Inputs;
  result?: Result;
  relatedJob: (job: Result["jobs"][number]) => boolean | undefined;
  locateTick: number;
  picked:string;
  inspect:(id:string)=>void;
  selected:string;
  inspectMachine: (id: string) => void;
};
const clock = (s: string) => s.slice(11, s.slice(17, 19) === "00" ? 16 : 19);
const pct = (x: number) => x * 100 + "%";
const insidePadding = 6;
const labelWidth = (text: number) => Math.min(180, text + 16);
type Range = { start: number; end: number };
type Segment = Range & { id: number; full: number };

/** Все координаты в пикселях видимого окна. Цветная полоса занимает только
 * фактический интервал. Номер короткой партии примыкает к ней справа или
 * слева. Если места нет, переносим всю пару на следующий уровень станка.
 * Партии отсортированы по началу, поэтому достаточно помнить правый край
 * предыдущей пары на каждом уровне. Простои остаются на первом уровне. */
function placeCaptions(items: Segment[], width: number, stops: Range[]) {
  const edges = [0];
  const captions = items.map(({ start, end, id, full }) => {
    const room = end - start - 2 * insidePadding;
    const short = width > 0 && Number.isFinite(id) && id > room;
    const size = short
      ? Math.min(labelWidth(id), Math.max(start, width - end))
      : 0;
    const options = short
      ? [
          { left: start, right: end + size, side: "right" },
          { left: start - size, right: end, side: "left" },
        ]
      : [{ left: start, right: end, side: "" }];
    const bounded = options.filter(
      (o) => o.left >= -0.01 && o.right <= width + 0.01,
    );
    for (const [lane, edge] of edges.entries()) {
      const fit = bounded.find(
        ({ left, right }) =>
          left >= edge - 0.01 &&
          (lane > 0 ||
            !stops.some((stop) => left < stop.end && right > stop.start)),
      );
      if (!fit) continue;
      edges[lane] = fit.right;
      return { lane, side: fit.side, width: size, quantity: full <= room };
    }
    // Размер ограничен большей из двух свободных сторон шкалы.
    const lane = edges.length;
    edges.push(bounded[0].right);
    return { lane, side: bounded[0].side, width: size, quantity: full <= room };
  });
  return { captions, lanes: edges.length };
}

const dayMinutes = 16 * 60;
const scales = [1, 2, 4, 8, 16];
const tickMinutes = [120, 60, 30, 15, 10];
function timeLabel(minutes: number) {
  const total = 8 * 60 + minutes;
  return (
    String(Math.floor(total / 60)).padStart(2, "0") +
    ":" +
    String(total % 60).padStart(2, "0")
  );
}

/** Показывает фактические интервалы API. При переходе через границу дня
 * обрезается только полоса, исходные сроки остаются в подписи. */
export function Timeline({
  day,
  machines,
  inputs,
  result,
  inspectMachine, selected, picked, inspect, relatedJob, locateTick,
  actions, movable, relocate, asOf, selection,locks,
}: Props) {


  const [showFree, setShowFree] = useState(false);
  const axis = useRef<HTMLDivElement>(null);
  const [metrics, measure] = useState({
    width: 0,
    sides: 0,
    sizes: new Map<string, number[]>(),
  });
  const [{ level, from }, setView] = useState({ level: 0, from: 0 });
  // Измеряем текст в реальном шрифте. Ширина образцов не зависит от того,
  // какой вариант подписи сейчас виден, поэтому наблюдатель не зацикливается.
  useLayoutEffect(() => {
    const target = axis.current;
    const rail = target?.closest(".rail");
    if (!target || !rail) return;
    const probes = rail.querySelectorAll<HTMLElement>(".jobMeasure");
    const update = () => {
      const width = target.getBoundingClientRect().width;
      const sizes = new Map<string, number[]>();
      probes.forEach((el) =>
        sizes.set(el.dataset.job!, [
          Math.ceil(el.firstElementChild!.getBoundingClientRect().width),
          Math.ceil(el.getBoundingClientRect().width),
        ]),
      );
      measure({
        width,
        sides: rail.getBoundingClientRect().width - width,
        sizes,
      });
    };
    const observer = new ResizeObserver(update);
    observer.observe(target);
    probes.forEach((el) => observer.observe(el));
    update();
    return () => observer.disconnect();
  }, [day, machines, result, level, from,locks.only]);
  const origin = Date.parse(day + "T08:00:00+03:00");

  const span = dayMinutes / scales[level];
  const step = tickMinutes[level];
  const to = from + span;
  const minute = (v: string) =>
    Math.min(dayMinutes, Math.max(0, (Date.parse(v) - origin) / 60000));
  const position = (v: string) =>
    Math.min(1, Math.max(0, (minute(v) - from) / span));
  const inView = (x: Interval) => position(x.end) > position(x.start);
  const drag = useJobDrag({inputs,result,movable,relocate,asOf,selection,locks},{span,visible:inView});
  const ghost = drag.ghost;
  const boundary = Math.min(1, Math.max(0, (dayMinutes / 2 - from) / span));
  const period = timeLabel(from) + "–" + timeLabel(to);
  const slide=useRef(0);
  function pan(start: number, byButton=false) {
    slide.current=byButton?Math.sign(start-from):0;
    setView({ level, from: Math.max(0, Math.min(dayMinutes - span, start)) });
  }
  const style = (x: Interval) => ({
    left: pct(position(x.start)),
    width: pct(position(x.end) - position(x.start)),
  });
  const visible = (x: Interval) => minute(x.end) > minute(x.start);
  const jobs = result?.jobs.filter(j=>visible(j)&&(!locks.only||j.locked)) ?? [];
  const rows = machines
    .map((m) => ({
      ...m,
      items: jobs
        .filter((j) => j.machine_id === m.machine_id)
        .sort((a, b) => a.start.localeCompare(b.start)),
      stops: inputs.outages.filter(
        (o) => o.machine_id === m.machine_id && visible(o),
      ),
    }))
    .sort(
      (a, b) =>
        Number(!!(b.items.length || b.stops.length)) -
        Number(!!(a.items.length || a.stops.length)),
    );
  // Резервируем место под самый плотный ряд, независимо от текущего
  // масштаба. При большом числе назначений прокручивается вся шкала.
  const required = Math.max(
    0,
    ...rows.map((m) =>
      m.items
        .filter(inView)
        .reduce(
          (sum, j) => sum + labelWidth(metrics.sizes.get(j.job_id)?.[0] ?? 0),
          0,
        ),
    ),
  );
  const firstFree = rows.findIndex((m) => !m.items.length && !m.stops.length);
  const active = rows.find((m) => picked ? m.items.some(j=>j.job_id===picked) : m.machine_id===selected);
  const chosenJob = active?.items.find((j) => j.job_id === picked);
  /** При увеличении берём середину видимой части выбранного задания.
   * После ручного сдвига за его пределы сохраняем центр текущего окна.
   * Привязка к делениям удерживает границу смены на линии сетки. */
  function zoom(next: number) {
    const job = chosenJob && inView(chosenJob) ? chosenJob : undefined;
    const center = job
      ? (Math.max(from, minute(job.start)) + Math.min(to, minute(job.end))) / 2
      : from + span / 2;
    centerAt(next, center);
  }
  function centerAt(next: number, center: number) {
    const length = dayMinutes / scales[next];
    const tick = tickMinutes[next];
    const start = Math.round((center - length / 2) / tick) * tick;
    setView({
      level: next,
      from: Math.max(0, Math.min(dayMinutes - length, start)),
    });
  }
  /** Выбираем самое узкое окно, вмещающее задание с запасом на округление начала. */
  function focusJob() {
    if (!chosenJob) return;
    const start = minute(chosenJob.start);
    const end = minute(chosenJob.end);
    let next = scales.length - 1;
    while (
      next > 0 &&
      dayMinutes / scales[next] - tickMinutes[next] < end - start
    )
      next--;
    centerAt(next, (start + end) / 2);
  }
  // Новый запрос может относиться к уже выбранной партии после ручной прокрутки.
  // Сохраняем масштаб, если партия помещается в окно целиком.
  const located = useRef(0);
  useLayoutEffect(() => {
    if (located.current === locateTick) return;
    located.current = locateTick;
    if (!chosenJob) return;
    const start = minute(chosenJob.start);
    const end = minute(chosenJob.end);
    if (start < from || end > to) {
      if (end - start + step > span) focusJob();
      else centerAt(level, (start + end) / 2);
    }
    axis.current?.closest(".timeline")?.scrollIntoView({ block: "nearest" });
  });
  useLayoutEffect(() => {
    const target = axis.current
      ?.closest(".rail")
      ?.querySelector(".batch[aria-expanded=true]");
    const viewport = axis.current?.closest(".timeline");
    if (!viewport || !target) return;
    // При изменении ширины панели сама шкала может остаться прежней
    // ширины. Отслеживаем и окно прокрутки, чтобы партия не ушла за край.
    const reveal = () => {
      const rect = target.getBoundingClientRect();
      const box = viewport.getBoundingClientRect();
      const top = axis.current!.getBoundingClientRect().bottom;
      const bottom = box.top + viewport.clientHeight;
      if (rect.top < top) viewport.scrollTop += rect.top - top - 8;
      else if (rect.bottom > bottom) viewport.scrollTop += rect.bottom - bottom + 8;
      const label = target.querySelector(".jobCaption")?.getBoundingClientRect();
      const left = Math.min(rect.left, label?.left ?? rect.left);
      const right = Math.max(rect.right, label?.right ?? rect.right);
      // На телефоне закреплённое название станка перекрывает левый край шкалы.
      const name = target.closest(".track")?.firstElementChild;
      const inset = name && getComputedStyle(name).position === "sticky" ? name.clientWidth : 0;
      if (left < box.left + inset || right > box.left + viewport.clientWidth)
        viewport.scrollLeft += (left + right - viewport.clientWidth - inset) / 2 - box.left;
    };
    const observer = new ResizeObserver(reveal);
    observer.observe(viewport);
    reveal();
    return () => observer.disconnect();
  }, [level, from, picked, locateTick, metrics.width, metrics.sides]);
  // При перетаскивании ползунка не запускаем переходы на каждом шаге.
  // Двигаем шкалу и задания вместе, сохраняя точное совпадение координат.
  const lastLevel=useRef(level);
  useLayoutEffect(()=>{
    const rail=axis.current?.closest(".rail");
    const direction=slide.current;
    slide.current=0;
    const resized=lastLevel.current!==level;
    lastLevel.current=level;
    if(!rail||(!resized&&!direction)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const animation=rail.animate([
      {opacity:0.68,translate:direction*8+"px 0"},
      {opacity:1,translate:"0px 0"}
    ],{duration:resized?210:160,easing:"cubic-bezier(.2,.7,.25,1)"});
    return ()=>animation.cancel();
  },[level,from]);
  const units = (n: number) => n.toLocaleString("ru-RU") + " шт.";
  return (
    <>
      {ghost && <div className="moveHint" data-error={!!ghost.error} style={{left:ghost.x,top:ghost.y}}>
        <strong>{ghost.slots.length>1 && "Заданий: "+ghost.slots.length+" · "}{ghost.slot.machine_id} · {clock(ghost.slot.start)}–{clock(ghost.slot.end)}</strong>
        <div>{ghost.error || (ghost.edge ? "Привязка · Зажмите Alt для отключения" : "Отпустите для переноса · Esc для отмены")}</div>
      </div>}
      {drag.notice && <div role="alert" className="moveNotice">{drag.notice}</div>}
      <div className="actions quick">
        {actions}
        <div className="timeZoom" role="group" aria-label="Масштаб времени">
          {chosenJob && (
            <button
              aria-label={"Приблизить " + chosenJob.order_id}
              title={"Приблизить " + chosenJob.order_id}
              onClick={focusJob}
            >
              <ScanSearch />
            </button>
          )}
          <button
            aria-label="Уменьшить масштаб"
            title="Уменьшить масштаб"
            disabled={!level}
            onClick={() => zoom(level - 1)}
          >
            <Minus />
          </button>
          <output key={level} aria-label="Масштаб">{scales[level]}×</output>
          <button
            aria-label="Увеличить масштаб"
            title="Увеличить масштаб"
            disabled={level === scales.length - 1}
            onClick={() => zoom(level + 1)}
          >
            <Plus />
          </button>
          <button disabled={!level} onClick={() => zoom(0)}>
            Весь день
          </button>
        </div>
      </div>
      {level > 0 && (
        <div className="timePan">
          <output aria-live="polite">{period}</output>
          <button
            title="Раньше"
            aria-label="Раньше"
            disabled={!from}
            onClick={() => pan(from - span / 2,true)}
          >
            <ChevronLeft />
          </button>
          <input
            type="range"
            aria-label="Видимый интервал"
            aria-valuetext={period}
            min={0}
            max={dayMinutes - span}
            step={step}
            value={from}
            onChange={(e) => pan(e.target.valueAsNumber)}
          />
          <button
            title="Позже"
            aria-label="Позже"
            disabled={to === dayMinutes}
            onClick={() => pan(from + span / 2,true)}
          >
            <ChevronRight />
          </button>
        </div>
      )}
      {drag.marquee.overlay}
      <div
        onPointerDown={drag.marquee.begin}
        className="timeline"
        style={
          {
            "--boundary": pct(boundary),
            "--division": pct(step / span),
          } as CSSProperties
        }
        tabIndex={0}
        role="region"
        aria-label="Расписание по часам"
      >
        <div
          className="railFrame"
          style={{
            width: "max(100%, " + Math.ceil(required + metrics.sides) + "px)",
          }}
        >
          <div className="rail">
          <div className="track axis">
            <b>Станок / участок</b>
            <div>
              <div className="shifts">
                <b style={{ width: pct(boundary) }}>
                  {boundary > 0 && (
                    <span><Sun aria-hidden="true" />{boundary < 0.24 ? "1-я" : "1-я смена"}</span>
                  )}
                </b>
                <b style={{ width: pct(1 - boundary) }}>
                  {boundary < 1 && (
                    <span><Moon aria-hidden="true" />{boundary > 0.76 ? "2-я" : "2-я смена"}</span>
                  )}
                </b>
              </div>
              <div ref={axis} className="ticks">
                {Array.from({ length: span / step }, (_, t) => (
                  <span key={t}>{timeLabel(from + t * step)}</span>
                ))}
              </div>
            </div>
            <b title="За весь день, с округлением вверх до минуты">
              {level ? "За день" : "В работе"}
            </b>
          </div>
          {rows.map((m, index) => {
            const free = result && firstFree >= 0 && index >= firstFree;
            const heading = free && index === firstFree && (
              <button
                className="freeHeading"
                aria-expanded={showFree || drag.dragging}
                onClick={() => setShowFree(!showFree)}
              >
                <ChevronRight />
                {locks.only?"Без закреплений":"Без заданий на выбранную дату"} ({rows.length - index})
              </button>
            );
            if (free && !showFree && !drag.dragging) return <Fragment key={m.machine_id}>{heading}</Fragment>;
            const duration = Math.ceil(
              m.items.reduce((v, j) => v + minute(j.end) - minute(j.start), 0) -
                1e-8,
            );
            const windows = drag.windows?.get(m.machine_id)?.filter(inView) ?? [];
            const available = windows.length > 0;
            const shown = m.items.filter(inView);
            const stops = m.stops.filter(inView);
            const { captions, lanes } = placeCaptions(
              shown.map((j) => {
                const [id, full] = metrics.sizes.get(j.job_id) ?? [
                  Infinity,
                  Infinity,
                ];
                const start = position(j.start) * metrics.width;
                const end = position(j.end) * metrics.width;
                const inset =
                  minute(j.start) < from || minute(j.end) > to ? 12 : 0;
                return { start, end, id: id + inset, full: full + inset };
              }),
              metrics.width,
              stops.map((stop) => ({
                start: position(stop.start) * metrics.width,
                end: position(stop.end) * metrics.width,
              })),
            );
            return (
              <Fragment key={m.machine_id}>
                {heading}
                <div data-available={available || undefined} data-machine={m.machine_id} className={"track " + (active === m ? "chosen" : "")}>
                  <button onClick={() => inspectMachine(m.machine_id)} aria-expanded={!picked&&active === m}>
                    <span>
                      {m.machine_id.split("_").map((part, index) => (
                        <Fragment key={index}>
                          {index > 0 && <>_<wbr /></>}
                          {part}
                        </Fragment>
                      ))}
                      <small>{m.area}</small>
                    </span>
                    {available ? <Check aria-label="Есть свободное время" /> : <ChevronRight />}
                  </button>
                  <div
                    className="bars"
                    data-stacked={lanes > 1}
                    style={{ "--lanes": lanes } as CSSProperties}
                  >
                    {windows.map(window => (
                      <span key={window.start} className="moveWindow" style={style(window)}
                        data-start={window.start} data-end={window.end} aria-hidden="true" />
                    ))}
                    {shown.map((j, i) => {
                      const caption = captions[i];
                      const chosen = active === m && picked === j.job_id;
                      const late = minute(j.start) >= dayMinutes / 2;
                      const hint = [
                        j.order_id,
                        units(j.qty),
                        clock(j.start) + "–" + clock(j.end),
                        late ? "2-я смена" : "1-я смена",
                        j.locked ? "Закреплено" : "",
                      ]
                        .filter(Boolean)
                        .join(" · ");
                      return (
                        <button
                          {...drag.handlers(j)}
                          key={j.job_id}
                          className={late ? "batch late" : "batch"}
                          style={{ ...style(j), "--lane": caption.lane } as CSSProperties}
                          data-label={caption.side || undefined}
                          data-cut-start={minute(j.start) < from}
                          data-cut-end={minute(j.end) > to}
                          aria-label={hint}
                          title={movable(j) ? hint + " · Перетащите для переноса" : hint}
                          data-related={relatedJob(j)}
                          aria-expanded={chosen}
                          onClick={() => inspect(chosen?"":j.job_id)}
                        >
                          {drag.marquee.selected(j) && <span className="jobCheck" aria-hidden="true">✓</span>}
                          <span className="measureClip" aria-hidden="true">
                            <span
                              className="jobMeasure"
                              data-job={j.job_id}
                              aria-hidden="true"
                            >
                              <span>{j.locked && <LockMark/>}{j.order_id}</span> · {units(j.qty)}
                            </span>
                          </span>
                          {caption.side ? (
                            <span
                              className="jobCaption"
                              style={{ width: caption.width }}
                            >
                              {j.locked && <LockMark/>}{j.order_id}
                            </span>
                          ) : (
                            <span
                              className="inside"
                              style={{ paddingInline: insidePadding }}
                            >
                              {j.locked && <LockMark/>}{j.order_id}
                              {caption.quantity ? " · " + units(j.qty) : ""}
                            </span>
                          )}
                        </button>
                      );
                    })}
                    {ghost?.slots.map((slot,index)=>slot.machine_id===m.machine_id && inView(slot) && (
                      <span key={index} className="moveGhost" data-edge={index===0?ghost.edge:undefined} data-error={!!ghost.error} style={style(slot)} />
                    ))}
                    {stops.map((o, k) => (
                      <span
                        className="stop"
                        key={k}
                        style={style(o)}
                        title={o.reason}
                      >
                        Простой
                      </span>
                    ))}
                  </div>
                  <b>
                    {duration
                      ? [
                          duration >= 60
                            ? Math.floor(duration / 60) + " ч"
                            : "",
                          duration % 60 ? (duration % 60) + " мин" : "",
                        ]
                          .filter(Boolean)
                          .join(" ")
                      : "–"}
                  </b>
                </div>{" "}
              </Fragment>
            );
          })}
          </div>
        </div>
      </div>
    </>
  );
}
