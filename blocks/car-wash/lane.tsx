"use client";

import { Play } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./car-wash.module.css";
import { LANE, LaneArt } from "./lane-art";
import { minutesOf, PROGRAMMES, programmeOf, SIZES, STATIONS } from "./wash";
import { useWash } from "./wash-context";

/** Gate, the five stations, and out: seven places from 0 to 1 along the lane. */
const STOPS = [0, ...STATIONS.map((st) => (st.x - LANE.start) / LANE.travel), 1];
const REST = 0.53;
const ENTER = 0.4;
const RUN_MS = 6400;

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const nearest = (p: number) =>
  STOPS.reduce((best, stop, i) => (Math.abs(stop - p) < Math.abs(STOPS[best] - p) ? i : best), 0);

export function Lane() {
  const { programme, size, setProgramme, setSize } = useWash();
  const chosen = programmeOf(programme);
  const stage = useRef<HTMLDivElement>(null);
  const at = useRef(REST);
  const goal = useRef(REST);
  /** Milliseconds into a full run, or null while the car simply follows its goal. */
  const run = useRef<number | null>(null);
  const frame = useRef(0);
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null);
  const [place, setPlace] = useState(() => nearest(REST));

  const paint = useCallback((p: number) => {
    at.current = p;
    stage.current?.style.setProperty("--p", p.toFixed(5));
    setPlace(nearest(p));
  }, []);

  const start = useCallback(() => {
    if (still()) {
      if (run.current !== null) goal.current = 1;
      run.current = null;
      paint(goal.current);
      return;
    }
    if (frame.current) return;
    stage.current?.setAttribute("data-moving", "true");
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(48, now - last);
      last = now;
      if (run.current !== null) {
        if (run.current < 0) {
          // Roll back to the gate first, quickly, like rewinding a film.
          paint(at.current * Math.exp(-dt / 90));
          if (at.current < 0.004) run.current = 0;
        } else {
          run.current = Math.min(RUN_MS, run.current + dt);
          const t = run.current / RUN_MS;
          paint(0.55 * t + 0.45 * (0.5 - Math.cos(Math.PI * t) / 2));
          if (t >= 1) {
            run.current = null;
            goal.current = 1;
          }
        }
      } else {
        const left = goal.current - at.current;
        if (Math.abs(left) < 0.0004) {
          paint(goal.current);
          if (!drag.current) {
            frame.current = 0;
            stage.current?.setAttribute("data-moving", "false");
            return;
          }
        } else paint(at.current + left * (1 - Math.exp(-dt / (drag.current ? 55 : 240))));
      }
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [paint]);

  const goTo = (p: number) => {
    run.current = null;
    goal.current = clamp(p);
    start();
  };
  const send = () => {
    run.current = -1;
    start();
  };

  // The page opens with the car already in the lane; it rolls the last metres through the brushes.
  useEffect(() => {
    if (!still()) {
      paint(ENTER);
      start();
    }
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [paint, start]);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    run.current = null;
    goal.current = at.current;
    drag.current = { x: e.clientX, from: at.current, moved: false };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 5) return;
    d.moved = true;
    const view = e.currentTarget.clientWidth;
    const art = e.currentTarget.firstElementChild?.getBoundingClientRect().width ?? view;
    // Where the whole lane fits, the car stays under the finger. On phones the lane slides as well.
    const track = (LANE.travel / LANE.width) * art;
    const reach = art > view + 1 ? Math.max(track - (art - view), view * 0.85) : track;
    goal.current = clamp(d.from + dx / reach);
    start();
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.moved || e.type === "pointercancel") return;
    const art = e.currentTarget.firstElementChild?.getBoundingClientRect();
    if (art) goTo((((e.clientX - art.left) / art.width) * LANE.width - LANE.start) / LANE.travel);
  };
  const keys = (e: KeyboardEvent) => {
    const now = nearest(goal.current);
    const next = {
      ArrowRight: now + 1,
      ArrowUp: now + 1,
      ArrowLeft: now - 1,
      ArrowDown: now - 1,
      Home: 0,
      End: STOPS.length - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    goTo(STOPS[Math.min(STOPS.length - 1, Math.max(0, next))]);
  };

  const station = STATIONS[place - 1];
  const lit = station && chosen.stations.includes(station.id);
  const title = station ? station.name : place === 0 ? "At the gate" : "Out";
  let text = "Two weeks of road on it. Windows up, radio on, we do the rest.";
  if (station) text = lit ? station.does : station.skipped;
  else if (place > 0) text = chosen.result;

  return (
    <section className={s.lane} aria-label="The wash lane" id="lane">
      <div
        ref={stage}
        className={s.stage}
        style={{ "--p": REST } as CSSProperties}
        role="slider"
        tabIndex={0}
        aria-label="Move the car along the wash lane"
        aria-valuemin={0}
        aria-valuemax={6}
        aria-valuenow={place}
        aria-valuetext={`${title}. ${text}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={keys}
      >
        <LaneArt programme={chosen} size={size} />
      </div>

      <div className={s.strip}>
        <p className={s.caption}>
          <b>{title}</b>
          <span>{text}</span>
        </p>
        <fieldset className={s.sizes}>
          <legend className={s.hidden}>Size of your car</legend>
          {SIZES.map((z) => (
            <label key={z.id}>
              <input
                type="radio"
                name="lane-size"
                checked={size === z.id}
                onChange={() => setSize(z.id)}
              />
              <span>{z.name}</span>
            </label>
          ))}
        </fieldset>
        <button type="button" className={s.send} onClick={send}>
          <Play size={16} fill="currentColor" aria-hidden="true" />
          Roll it through
        </button>
      </div>

      <fieldset className={s.programmes}>
        <legend className={s.hidden}>Programme</legend>
        {PROGRAMMES.map((p) => (
          <label key={p.id}>
            <input
              type="radio"
              name="lane-programme"
              checked={programme === p.id}
              onChange={() => {
                setProgramme(p.id);
                send();
              }}
            />
            <span className={s.programme}>
              <b>{p.name}</b>
              <span className={s.steps}>{p.steps}</span>
              <span className={s.cost}>
                <strong>£{p.price[size]}</strong>
                <span>{minutesOf(p.id, size)} min</span>
              </span>
            </span>
          </label>
        ))}
      </fieldset>
    </section>
  );
}
