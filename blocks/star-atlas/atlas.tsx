"use client";

import { Minus, Plus, X } from "lucide-react";
import { type PointerEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { draw, HOUR, type Ink, type Scene, YEAR } from "./draw";
import {
  DAYS,
  date,
  EDGE,
  figures,
  firstStars,
  pick,
  START,
  sidereal,
  stand,
  sun,
  where,
} from "./sky";
import s from "./star-atlas.module.css";

const LATER = 13 + 22 / 24;
const QUARTER = 1 / 96;
const PRICE = 18;
const TAU_MS = 420;

type Grab = {
  kind: "hour" | "day";
  id: number;
  a: number;
  v: number;
  at: number;
};
type Run = {
  from: number;
  to: number;
  drift: number;
  nights: number;
  start: number;
  ms: number;
  glide: boolean;
};

/** Pulls a value towards its nearest step without ever stopping it. */
const detent = (v: number, step: number) => {
  const k = v / step;
  return v - (Math.sin(k * Math.PI * 2) * 0.62 * step) / (Math.PI * 2);
};
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** What the page says about a moment. */
function tell(t: number, code: string) {
  const { alt } = sun(t);
  if (alt > -0.8)
    return { line: "The sun is up.", more: `The first stars show at ${firstStars(t)}.` };
  const f = figures.find((x) => x.code === code) ?? figures[0];
  if (alt > -6)
    return {
      line: t % 1 > 0.5 ? "Dusk." : "Dawn.",
      more:
        t % 1 > 0.5
          ? "Give your eyes twenty minutes to get used to the dark."
          : "The last stars go out one by one.",
    };
  return { line: stand(f, t), more: f.fact ?? "" };
}

export function Atlas({ still }: { still: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pole = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const api = useRef<{
    /** Moves to a moment through the hours, or night by night at the same hour. */
    go: (to: number, by: "hour" | "night", ms: number) => void;
    /** Where the sky is, or is on its way to. */
    t: () => number;
  } | null>(null);
  const [t, setT] = useState(START);
  const [code, setCode] = useState(() => pick(sidereal(START)).code);
  const [ready, setReady] = useState(false);
  const [places, setPlaces] = useState(2);
  const [held, setHeld] = useState(false);
  const id = useId();

  const now = date(t);
  // A night belongs to the evening it began on.
  const evening = date(t - 0.5);
  const words = tell(t, code);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    const po = pole.current;
    const c = cv?.getContext("2d");
    if (!el || !cv || !po || !c) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let time = START;
    let drift = 0;
    let raw = START;
    let grab: Grab | null = null;
    let run: Run | null = null;
    let frame = 0;
    let last = 0;
    let minute = -1;
    let focus = pick(sidereal(START)).code;
    let chosen = false;
    let ink: Ink;
    const view: Scene = {
      t: START,
      drift: 0,
      u: 1,
      x: 0,
      y: 0,
      mark: 0,
      light: 0,
      drawn: figures.map(() => 0),
      lit: figures.map(() => 0),
      seen: new Map(),
      dt: 0,
      small: false,
    };

    const paint = (stamp: number) => {
      frame = 0;
      const dt = last ? Math.min(50, stamp - last) : 16;
      last = stamp;
      let busy = false;
      if (grab) {
        const hours = grab.kind === "hour";
        const want = calm.matches ? raw : detent(raw, hours ? QUARTER : 1);
        const k = 1 - Math.exp(-dt / 28);
        if (hours) time += (want - time) * k;
        drift += ((hours ? 0 : want) - drift) * k;
        busy = Math.abs(want - (hours ? time : drift)) > 1e-5 || (hours && Math.abs(drift) > 1e-3);
      } else if (run) {
        const p = Math.min(1, (stamp - run.start) / run.ms);
        const e = run.glide
          ? (1 - Math.exp(-p * 7)) / (1 - Math.exp(-7))
          : p < 0.5
            ? 4 * p ** 3
            : 1 - (2 - 2 * p) ** 3 / 2;
        time = run.from + (run.to - run.from) * e;
        drift = run.drift + (run.nights - run.drift) * e;
        if (p < 1) busy = true;
        else {
          run = null;
          fold();
        }
      }
      const lst = sidereal(time, drift);
      if (!chosen) focus = pick(lst, focus).code;
      view.t = time;
      view.drift = drift;
      view.light = clamp((sun(time, drift).alt + 13) / 13, 0, 1);
      figures.forEach((f, i) => {
        const risen = where(f.ra, f.dec, lst).alt > 6 ? 1 : 0;
        const lit = f.code === focus && risen ? 1 : 0;
        if (calm.matches) {
          view.drawn[i] = risen;
          view.lit[i] = lit;
          return;
        }
        const d = view.drawn[i];
        view.drawn[i] = clamp(d + (risen ? dt / 1300 : -dt / 380), 0, 1);
        view.lit[i] = clamp(view.lit[i] + (lit ? dt / 420 : -dt / 420), 0, 1);
        if (view.drawn[i] !== risen || view.lit[i] !== lit) busy = true;
      });
      const dpr = Math.min(2, devicePixelRatio || 1);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, cv.width, cv.height);
      view.dt = calm.matches ? 1e3 : dt;
      if (!draw(c, ink, view)) busy = true;
      const shown = time + Math.round(drift);
      const m = date(shown).index * 1440 + date(shown).minutes;
      if (m !== minute) {
        minute = m;
        setT(shown);
      }
      setCode(focus);
      if (busy) wake();
      else last = 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    /** Whole nights that have passed become part of the date. */
    const fold = () => {
      const n = Math.round(drift);
      time += n;
      drift -= n;
    };
    const go = (to: number, nights: number, ms: number, glide = false) => {
      chosen = false;
      if (calm.matches || document.hidden) {
        run = null;
        time = to;
        drift = nights;
        fold();
      } else run = { from: time, to, drift, nights, start: performance.now(), ms, glide };
      wake();
    };
    api.current = {
      go: (to, by, ms) => {
        fold();
        const nights = by === "night" ? Math.round(to - time) : 0;
        go(to - nights, nights, ms);
      },
      t: () => (run ? run.to + run.nights : time + Math.round(drift)),
    };

    const measure = () => {
      const css = getComputedStyle(el);
      const v = (n: string) => css.getPropertyValue(n).trim();
      ink = {
        disc: v("--sky-disc"),
        up: v("--sky-up"),
        day: v("--sky-day"),
        line: v("--sky-line"),
        star: v("--sky-star"),
        accent: v("--hero-accent"),
        display: css.getPropertyValue("--font-display"),
        body: css.getPropertyValue("--font-body"),
      };
      const box = el.getBoundingClientRect();
      const p = po.getBoundingClientRect();
      view.u = p.width;
      view.x = p.left - box.left;
      view.y = p.top - box.top;
      view.mark = Number(v("--mark"));
      view.small = box.width < 700;
      const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(box.width * dpr);
      cv.height = Math.round(box.height * dpr);
      if (frame) cancelAnimationFrame(frame);
      paint(performance.now());
    };
    const size = new ResizeObserver(measure);
    size.observe(el);
    document.fonts?.ready.then(measure);
    measure();
    setReady(true);
    const intro = setTimeout(() => {
      if (!calm.matches && !grab && !run && time === START) go(LATER, 0, 2600);
    }, 900);

    // Dragging: the disc turns the hours, the outer ring turns the nights.
    const polar = (e: globalThis.PointerEvent) => {
      const box = cv.getBoundingClientRect();
      const x = e.clientX - box.left - view.x;
      const y = e.clientY - box.top - view.y;
      return { r: Math.hypot(x, y) / view.u, a: Math.atan2(x, y), x: x / view.u, y: y / view.u };
    };
    const over = (r: number) => (r > YEAR + 0.12 ? null : r > HOUR ? "day" : "hour");
    let tapped = { x: 0, y: 0, moved: 0 };
    const down = (e: globalThis.PointerEvent) => {
      const p = polar(e);
      const kind = over(p.r);
      if (!kind || e.button) return;
      cv.setPointerCapture(e.pointerId);
      run = null;
      fold();
      raw = kind === "hour" ? time : drift;
      grab = { kind, id: e.pointerId, a: p.a, v: 0, at: e.timeStamp };
      tapped = { x: p.x, y: p.y, moved: 0 };
      cv.style.cursor = "grabbing";
    };
    const move = (e: globalThis.PointerEvent) => {
      const p = polar(e);
      if (!grab) {
        cv.style.cursor = over(p.r) ? "grab" : "";
        return;
      }
      if (e.pointerId !== grab.id) return;
      let d = p.a - grab.a;
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      grab.a = p.a;
      // Close to the pole a small move would spin the sky, so it is held back there.
      d *= clamp(p.r / 0.7, 0, 1);
      // Sky and hours: east to west is forward. The rings run the other way round.
      const turn = d / (Math.PI * 2);
      const dt = grab.kind === "day" ? -turn * DAYS : p.r > EDGE ? -turn : turn;
      raw += dt;
      tapped.moved += Math.abs(d) * p.r * view.u;
      if (tapped.moved > 4) chosen = false;
      const ms = Math.max(1, e.timeStamp - grab.at);
      grab.v += (dt / ms - grab.v) * 0.4;
      grab.at = e.timeStamp;
      wake();
    };
    const up = (e: globalThis.PointerEvent) => {
      if (!grab || e.pointerId !== grab.id) return;
      const g = grab;
      grab = null;
      fold();
      cv.style.cursor = "grab";
      if (tapped.moved < 4) {
        // A tap picks the figure under the finger.
        const lst = sidereal(time, drift);
        let near = 0.24;
        for (const f of figures) {
          if (!f.weight || where(f.ra, f.dec, lst).alt < 6) continue;
          for (const l of f.lines) {
            const ang = lst * (Math.PI / 180);
            const mx = (l.a.x + l.b.x) / 2;
            const my = (l.a.y + l.b.y) / 2;
            const x = mx * Math.cos(ang) + my * Math.sin(ang);
            const y = my * Math.cos(ang) - mx * Math.sin(ang);
            const dist = Math.hypot(x - tapped.x, y - tapped.y);
            if (dist < near) {
              near = dist;
              focus = f.code;
              chosen = true;
            }
          }
        }
        wake();
        return;
      }
      const v = e.timeStamp - g.at > 90 ? 0 : g.v;
      if (g.kind === "hour") {
        const to = Math.round((raw + clamp(v * TAU_MS, -0.45, 0.45)) / QUARTER) * QUARTER;
        go(to, 0, 700 + Math.min(1500, Math.abs(to - time) * 5200), true);
      } else {
        // Folding moved whole nights into the date, so only the coasting is left to do.
        const nights = Math.round(clamp(v * TAU_MS, -70, 70));
        go(time, nights, 700 + Math.min(1500, Math.abs(nights) * 24), true);
      }
    };
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    return () => {
      clearTimeout(intro);
      size.disconnect();
      cancelAnimationFrame(frame);
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", up);
      api.current = null;
    };
  }, []);

  // Both dials count from noon, so one night stays in one piece.
  const setHour = (v: number) => {
    const at = api.current;
    if (at) at.go(Math.floor(at.t() - 0.5 + 1e-6) + 0.5 + v * QUARTER, "hour", 320);
  };
  const setNight = (v: number) => {
    const at = api.current;
    if (!at) return;
    const night = Math.floor(at.t() - 0.5 + 1e-6);
    at.go(at.t() + v - (((night % DAYS) + DAYS) % DAYS), "night", 480);
  };
  const tonight = () => {
    const at = api.current;
    if (!at) return;
    const now = new Date();
    // Any common year will do: 29 February shares the sky of the 28th.
    const leap = now.getMonth() === 1 && now.getDate() === 29;
    const day = Math.round(
      (Date.UTC(2023, now.getMonth(), leap ? 28 : now.getDate()) - Date.UTC(2023, 0, 1)) / 864e5,
    );
    let to = Math.floor(at.t() / DAYS) * DAYS + day + 22 / 24;
    if (to - at.t() > DAYS / 2) to -= DAYS;
    if (at.t() - to > DAYS / 2) to += DAYS;
    at.go(to, "night", 2200);
  };
  const stop = (e: PointerEvent) => e.stopPropagation();

  return (
    <div ref={root} className={s.stage} data-ready={ready || undefined}>
      <div className={s.sky} aria-hidden="true">
        <div ref={pole} className={s.pole}>
          {still}
        </div>
        <canvas ref={canvas} className={s.canvas} />
      </div>

      <header className={s.nav}>
        <a href="#top" className={s.brand}>
          <svg viewBox="0 0 28 28" aria-hidden="true">
            <circle cx="14" cy="14" r="12.75" />
            <circle cx="14" cy="18.2" r="8.55" />
            <circle cx="14" cy="10.4" r="1.9" className={s.dot} />
          </svg>
          Ninth Hill Observatory
        </a>
        <nav aria-label="Main">
          <a href="#telescope">The telescope</a>
          <a href="#visit">Finding us</a>
        </nav>
      </header>

      <div className={s.copy} onPointerDown={stop}>
        <h1 className={s.title}>
          <span className={s.date}>
            {now.day} {now.month}
          </span>{" "}
          <span className={s.time}>
            {now.time} <small>GMT</small>
          </span>
        </h1>
        <p className={s.lead}>
          <strong key={words.line}>{words.line}</strong> <span key={words.more}>{words.more}</span>
        </p>

        <div className={s.dials}>
          <label className={s.dial}>
            <span>Hour</span>
            <input
              type="range"
              min={0}
              max={95}
              step={1}
              value={Math.round((((now.minutes + 720) % 1440) / 15) % 96)}
              onChange={(e) => setHour(Number(e.target.value))}
              aria-valuetext={`${now.time}. ${words.line}`}
            />
          </label>
          <label className={s.dial}>
            <span>Night</span>
            <input
              type="range"
              min={0}
              max={364}
              step={1}
              value={evening.index}
              onChange={(e) => setNight(Number(e.target.value))}
              aria-valuetext={`${evening.day} ${evening.month}`}
            />
          </label>
        </div>

        <div className={s.actions}>
          <button
            type="button"
            className={s.book}
            onClick={() => {
              setHeld(false);
              dialog.current?.showModal();
            }}
          >
            Book {evening.day} {evening.month}
          </button>
          <button type="button" className={s.quiet} onClick={tonight}>
            Tonight’s sky
          </button>
        </div>
        <p className={s.note}>
          Open every clear night, from dark until two. Ten places, one very large mirror.
        </p>
      </div>

      <dialog ref={dialog} className={s.dialog} aria-labelledby={`${id}-t`}>
        <button
          type="button"
          className={s.close}
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          <X aria-hidden="true" />
        </button>
        <h2 id={`${id}-t`}>{held ? "See you up there" : `${evening.day} ${evening.month}`}</h2>
        {held ? (
          <p role="status">
            {places === 1 ? "One place is" : `${places} places are`} held for the night of{" "}
            {evening.day} {evening.month}. If clouds come in we write to you by six. Wear more than
            you think you need.
          </p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setHeld(true);
            }}
          >
            <p>We start when it is dark. You pay at the door.</p>
            <label className={s.field}>
              Email
              <input type="email" required autoComplete="email" placeholder="you@example.com" />
            </label>
            <fieldset className={s.places}>
              <legend>Places</legend>
              <button
                type="button"
                aria-label="One place fewer"
                disabled={places < 2}
                onClick={() => setPlaces(places - 1)}
              >
                <Minus aria-hidden="true" />
              </button>
              <output aria-live="polite">{places}</output>
              <button
                type="button"
                aria-label="One place more"
                disabled={places > 9}
                onClick={() => setPlaces(places + 1)}
              >
                <Plus aria-hidden="true" />
              </button>
              <b>£{places * PRICE}</b>
            </fieldset>
            <button type="submit" className={s.book}>
              Hold {places === 1 ? "my place" : `${places} places`}
            </button>
          </form>
        )}
      </dialog>
    </div>
  );
}
