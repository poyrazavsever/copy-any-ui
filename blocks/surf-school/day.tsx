"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FIRST_HOUR, HOURS, LAST_HOUR, LESSON, tideAt, tideWord, verdict, waveAt } from "./data";
import s from "./surf-school.module.css";

const HIGH = 380;
const FLOOR = 50;
/** Pixels for a metre of tide. Waves are drawn at twice that, or nobody would see them. */
const metre = (width: number) => Math.min(38, 20 + width / 80);
const STEPS = LAST_HOUR - FIRST_HOUR + 1;
/** Where on the wave the board sits: on the face, just in front of the crest. */
const FACE = 1;

/** Everything in the picture follows one number: the hour the board is at. */
function picture(at: number, width: number) {
  const column = width / STEPS;
  const long = Math.max(width < 640 ? 66 : 92, width / 11);
  const scale = metre(width);
  const toX = (hour: number) => (hour - FIRST_HOUR + 0.5) * column;
  const board = toX(at);
  const surface = (x: number, lag = 0) => {
    const hour = x / column + FIRST_HOUR - 0.5;
    const turn = ((x - board * (1 - lag)) / long) * 2 * Math.PI + FACE + lag * 7;
    // Leaning a little forward, with narrow crests and wide troughs
    const swell = 2 * ((1 + Math.cos(turn + 0.35 * Math.sin(turn))) / 2) ** 1.5 - 0.8;
    return HIGH - FLOOR - (tideAt(hour) + waveAt(hour) * swell) * scale;
  };
  const trace = (lag: number, lift: number) => {
    let d = "";
    for (let x = -6; x <= width + 6; x += 6)
      d += `${d ? "L" : "M"}${x} ${(surface(x, lag) - lift).toFixed(1)}`;
    return `${d}V${HIGH}H-6Z`;
  };
  const tilt = (Math.atan2(surface(board + 18) - surface(board - 18), 36) * 180) / Math.PI;
  return {
    front: trace(0, 0),
    back: trace(0.3, 12),
    board: `translate(${board.toFixed(1)} ${(surface(board) - 3).toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${width < 640 ? 0.75 : 1.15})`,
    line: board,
    lesson: { x: toX(LESSON.from), width: column * (LESSON.to - LESSON.from) },
  };
}

export function Day() {
  const [hour, setHour] = useState(LESSON.from);
  const [width, setWidth] = useState(1440);
  const box = useRef<HTMLDivElement>(null);
  const front = useRef<SVGPathElement>(null);
  const back = useRef<SVGPathElement>(null);
  const board = useRef<SVGGElement>(null);
  const line = useRef<SVGLineElement>(null);
  const now = useRef({ at: LESSON.from as number, speed: 0 });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setWidth(el.clientWidth));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const draw = () => {
      const p = picture(now.current.at, width);
      front.current?.setAttribute("d", p.front);
      back.current?.setAttribute("d", p.back);
      board.current?.setAttribute("transform", p.board);
      line.current?.setAttribute("transform", `translate(${p.line} 0)`);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      now.current = { at: hour, speed: 0 };
      draw();
      return;
    }
    let frame = 0;
    let last = 0;
    const roll = (time: number) => {
      const dt = last ? Math.min(0.032, (time - last) / 1000) : 0.016;
      last = time;
      const n = now.current;
      n.speed += ((hour - n.at) * 30 - n.speed * 8) * dt;
      n.at += n.speed * dt;
      const done = Math.abs(hour - n.at) < 0.002 && Math.abs(n.speed) < 0.01;
      if (done) now.current = { at: hour, speed: 0 };
      draw();
      if (!done) frame = requestAnimationFrame(roll);
    };
    frame = requestAnimationFrame(roll);
    return () => cancelAnimationFrame(frame);
  }, [hour, width]);

  const first = picture(now.current.at, width);
  const { wind, offLand } = HOURS[hour - FIRST_HOUR];

  return (
    <section className={s.day} id="day" aria-labelledby="day-title">
      <div className={s.dayHead}>
        <h2 id="day-title">Saturday, hour by hour</h2>
        <p className={s.verdict}>{verdict(hour)}</p>
      </div>
      <dl className={s.now}>
        <div>
          <dt>Time</dt>
          <dd>{hour}:00</dd>
        </div>
        <div>
          <dt>Waves</dt>
          <dd>{waveAt(hour).toFixed(1)} m</dd>
        </div>
        <div>
          <dt>Tide, {tideWord(hour)}</dt>
          <dd>{tideAt(hour).toFixed(1)} m</dd>
        </div>
        <div>
          <dt>Wind, off the {offLand ? "land" : "sea"}</dt>
          <dd>{wind} kn</dd>
        </div>
      </dl>
      <div className={s.chart} ref={box}>
        <svg
          className={s.scene}
          viewBox={`0 0 ${width} ${HIGH}`}
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
        >
          <rect x={first.lesson.x} width={first.lesson.width} height={HIGH} className={s.slot} />
          <text x={first.lesson.x + first.lesson.width / 2} y="30" className={s.slotName}>
            Lesson
          </text>
          <path ref={back} d={first.back} className={s.back} />
          <line
            ref={line}
            y1="44"
            y2={HIGH}
            transform={`translate(${first.line} 0)`}
            className={s.at}
          />
          <path ref={front} d={first.front} className={s.front} />
          <g ref={board} transform={first.board}>
            <path d="M-27 3L-22 18Q-15 16-15 4Z" className={s.fin} />
            <path d="M-40 0Q-24-4 0-4Q29-4 45-12Q37 4 5 5Q-29 6-40 0Z" className={s.rideBoard} />
          </g>
        </svg>
        <ol className={s.hours} aria-hidden="true">
          {HOURS.map((h) => (
            <li key={h.hour} data-on={h.hour === hour}>
              <b>{h.hour}</b>
              <span>
                {h.offLand ? <ArrowUp /> : <ArrowDown />}
                {h.wind}
              </span>
            </li>
          ))}
        </ol>
        <input
          type="range"
          min={FIRST_HOUR}
          max={LAST_HOUR}
          value={hour}
          aria-label="Hour of the day"
          aria-valuetext={`${hour}:00. Waves ${waveAt(hour).toFixed(1)} metres, tide ${tideWord(hour)}, wind ${wind} knots off the ${offLand ? "land" : "sea"}`}
          onChange={(e) => setHour(Number(e.target.value))}
        />
      </div>
      <p className={s.key}>
        The water rises with the tide. The waves on it are drawn twice as high as they are. Below
        each hour: the wind in knots, <ArrowUp aria-hidden="true" /> off the land,{" "}
        <ArrowDown aria-hidden="true" /> off the sea.
      </p>
    </section>
  );
}
