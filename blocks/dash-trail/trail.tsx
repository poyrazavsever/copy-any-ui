"use client";

import { Pause, Play } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Charts } from "./charts";
import { clock, days, LAST, samples, stops, thousands } from "./climb";
import s from "./dash-trail.module.css";
import { painter, type View } from "./painter";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const TILT = 0.5;
/** Where the page opens: the last pull of the second day. */
const OPEN = stops[1].at + 32;

/** The mountain turns with you, so you never walk out of sight for long. */
const turns = [-0.62, -0.5, -0.42, -0.1, 0.42];
function facing(pos: number) {
  let i = 0;
  while (i < stops.length - 2 && pos > stops[i + 1].at) i++;
  const t = clamp((pos - stops[i].at) / (stops[i + 1].at - stops[i].at), 0, 1);
  return turns[i] + (turns[i + 1] - turns[i]) * t * t * (3 - 2 * t);
}

const low = 1500;
const high = 4300;
const level = (metres: number) => 100 - ((metres - low) / (high - low)) * 100;
const profile = samples.map((p, i) => `${i},${level(p.altitude).toFixed(1)}`).join(" L");

export function Trail() {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [now, setNow] = useState(OPEN);
  const [goal, setGoal] = useState(OPEN);
  const [playing, setPlaying] = useState(false);
  const [turned, setTurned] = useState(0);

  const m = useRef({
    view: { yaw: facing(OPEN), tilt: TILT, pos: OPEN, rise: 1 } as View,
    to: OPEN,
    off: 0,
    spin: 0,
    tilt: TILT,
    lift: 0,
    held: false,
    playing: false,
    shown: OPEN,
    frame: 0,
    last: 0,
  });
  const wake = useRef(() => {});

  const go = useCallback((pos: number) => {
    const k = m.current;
    k.to = clamp(pos, 0, LAST);
    setGoal(Math.round(k.to));
    wake.current();
  }, []);

  const stop = useCallback(() => {
    m.current.playing = false;
    setPlaying(false);
  }, []);

  useEffect(() => {
    const el = canvas.current;
    const box = stage.current;
    const page = root.current;
    if (!el || !box || !page) return;
    const k = m.current;
    const css = getComputedStyle(page);
    const v = (name: string) => css.getPropertyValue(name).trim();
    const paint = painter(el, {
      land: v("--sec-land"),
      peak: v("--sec-peak"),
      line: v("--sec-line"),
      fg: v("--sec-fg"),
      accent: v("--sec-accent"),
      accentFg: v("--sec-accent-fg"),
      ring: v("--sec-ice"),
      warm: v("--sec-warm"),
      font: css.fontFamily,
    });
    if (!paint) return;
    let seen = true;

    const show = () => {
      const { pos } = k.view;
      paint.draw(k.view);
      const near = Math.round(pos);
      const day = days[samples[near].day];
      const inside = clamp((pos - day.first + 0.5) / day.own.length, 0, 1);
      page.style.setProperty("--at", inside.toFixed(4));
      page.style.setProperty("--along", (pos / LAST).toFixed(5));
      const i = Math.min(LAST - 1, Math.floor(pos));
      const metres =
        samples[i].altitude + (samples[i + 1].altitude - samples[i].altitude) * (pos - i);
      page.style.setProperty("--up", (level(metres) / 100).toFixed(4));
      if (near !== k.shown) {
        k.shown = near;
        setNow(near);
      }
    };

    const step = (time: number) => {
      const dt = Math.min(0.04, (time - k.last) / 1000 || 0.016);
      k.last = time;
      const { view } = k;
      if (k.playing) {
        k.to = Math.min(LAST, k.to + dt * 9);
        setGoal(Math.round(k.to));
        if (k.to === LAST) stop();
      }
      const before = view.pos;
      // Quick, but a long way still looks like a walk.
      const most = 75 * dt;
      view.pos += clamp(
        (k.to - view.pos) * (1 - Math.exp(-dt * (k.playing ? 14 : 8))),
        -most,
        most,
      );
      if (Math.abs(k.to - view.pos) < 0.01) view.pos = k.to;
      if (!k.held) {
        k.off += k.spin * dt;
        k.spin *= Math.exp(-dt * 2.6);
        // Walking on brings the mountain back round to the walker.
        k.off *= Math.exp(-Math.abs(view.pos - before) * 0.05);
      }
      view.yaw = facing(view.pos) + k.off;
      view.tilt += (k.tilt - view.tilt) * (1 - Math.exp(-dt * 12));
      if (k.lift < 1) {
        k.lift = Math.min(1, k.lift + dt / 1.7);
        view.rise = 1 - (1 - k.lift) ** 4;
      }
      show();
      const busy =
        k.playing ||
        k.held ||
        k.lift < 1 ||
        view.pos !== k.to ||
        Math.abs(k.spin) > 0.002 ||
        Math.abs(k.tilt - view.tilt) > 0.0005;
      k.frame = busy && seen ? requestAnimationFrame(step) : 0;
    };

    wake.current = () => {
      if (calm() && !k.playing) {
        k.lift = 1;
        k.spin = 0;
        k.off *= Math.exp(-Math.abs(k.to - k.view.pos) * 0.05);
        Object.assign(k.view, { pos: k.to, rise: 1, tilt: k.tilt, yaw: facing(k.to) + k.off });
        show();
      } else if (!k.frame && seen) {
        k.last = performance.now();
        k.frame = requestAnimationFrame(step);
      }
    };

    const size = new ResizeObserver(() => {
      paint.resize(box.clientWidth, box.clientHeight);
      show();
      wake.current();
    });
    size.observe(box);
    const watch = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) wake.current();
    });
    watch.observe(page);
    document.fonts.ready.then(() => el.isConnected && show());

    const over = (e: globalThis.PointerEvent) => {
      if (k.held || e.pointerType !== "mouse") return;
      const b = el.getBoundingClientRect();
      const id = paint.hit(e.clientX - b.left, e.clientY - b.top)?.id;
      if (id === k.view.over) return;
      k.view.over = id;
      box.dataset.pin = id ? "yes" : "no";
      show();
    };
    const tap = (e: MouseEvent) => {
      const b = el.getBoundingClientRect();
      const found = paint.hit(e.clientX - b.left, e.clientY - b.top);
      if (!found || box.dataset.moved === "yes") return;
      stop();
      go(found.at);
    };
    box.addEventListener("pointermove", over);
    box.addEventListener("click", tap);
    return () => {
      size.disconnect();
      watch.disconnect();
      box.removeEventListener("pointermove", over);
      box.removeEventListener("click", tap);
      cancelAnimationFrame(k.frame);
      k.frame = 0;
    };
  }, [go, stop]);

  const drag = useRef({ x: 0, y: 0, off: 0, tilt: 0, time: 0 });
  const press = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    const k = m.current;
    k.held = true;
    k.spin = 0;
    drag.current = { x: e.clientX, y: e.clientY, off: k.off, tilt: k.tilt, time: e.timeStamp };
    e.currentTarget.dataset.moved = "no";
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const k = m.current;
    if (!k.held) return;
    const d = drag.current;
    const box = e.currentTarget;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 5) box.dataset.moved = "yes";
    // Front slopes follow the hand.
    const off = d.off - ((e.clientX - d.x) / box.clientWidth) * 4;
    const dt = Math.max(4, e.timeStamp - d.time) / 1000;
    k.spin = k.spin * 0.6 + clamp((off - k.off) / dt, -7, 7) * 0.4;
    k.off = off;
    d.time = e.timeStamp;
    if (e.pointerType === "mouse")
      k.tilt = clamp(d.tilt + ((e.clientY - d.y) / box.clientHeight) * 1.3, 0.3, 1.15);
    wake.current();
  };
  const release = (e: PointerEvent<HTMLDivElement>) => {
    const k = m.current;
    if (!k.held) return;
    k.held = false;
    if (e.timeStamp - drag.current.time > 80) k.spin = 0;
    setTurned(Math.round((k.off * 180) / Math.PI) % 360);
    wake.current();
  };
  const nudge = (e: KeyboardEvent) => {
    const way = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
    if (!way) return;
    e.preventDefault();
    const k = m.current;
    if (calm()) k.off += way * 0.2;
    else k.spin += way * 0.7;
    setTurned(Math.round(((k.off + way * 0.2) * 180) / Math.PI) % 360);
    wake.current();
  };

  const play = () => {
    const k = m.current;
    if (k.playing) return stop();
    if (k.to >= LAST) {
      k.to = 0;
      if (calm()) k.view.pos = 0;
    }
    k.playing = true;
    setPlaying(true);
    wake.current();
  };

  const here = samples[now];
  const passed = stops.findLastIndex((p) => p.at <= now);

  return (
    <div ref={root} className={s.app}>
      <header className={s.head}>
        <div>
          <h1>Mount Arvenn</h1>
          <p>12 to 14 September</p>
        </div>
        <p className={s.reading}>
          <span>
            {days[here.day].name}, {clock(here.time)}
          </span>
          <strong>
            {thousands(here.altitude)} <small>m</small>
          </strong>
        </p>
      </header>

      <div
        ref={stage}
        className={s.stage}
        role="slider"
        tabIndex={0}
        aria-label="Turn the mountain"
        aria-valuemin={-360}
        aria-valuemax={360}
        aria-valuenow={turned}
        aria-valuetext={`Turned ${turned} degrees`}
        onPointerDown={press}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDown={nudge}
      >
        <canvas ref={canvas} />
      </div>

      <div className={s.walk}>
        <button type="button" onClick={play} aria-label={playing ? "Pause" : "Walk the route"}>
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>
        <div className={s.profile}>
          <svg viewBox={`0 0 ${LAST} 100`} preserveAspectRatio="none" aria-hidden="true">
            <path className={s.area} d={`M0,100 L${profile} L${LAST},100Z`} />
            <path className={s.way} d={`M${profile}`} />
          </svg>
          <svg
            className={s.walked}
            viewBox={`0 0 ${LAST} 100`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path className={s.area} d={`M0,100 L${profile} L${LAST},100Z`} />
            <path className={s.way} d={`M${profile}`} />
          </svg>
          <input
            type="range"
            min={0}
            max={LAST}
            value={goal}
            aria-label="Moment of the climb"
            aria-valuetext={`${days[samples[goal].day].name}, ${clock(samples[goal].time)}, ${samples[goal].altitude} metres`}
            onChange={(e) => {
              stop();
              go(Number(e.target.value));
            }}
          />
          <span className={s.thumb} aria-hidden="true">
            <i />
          </span>
          <ul aria-hidden="true">
            {days.map((d, i) => (
              <li
                key={d.name}
                data-on={i === here.day}
                style={{ left: `${(d.first / LAST) * 100}%` }}
              >
                {d.name}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Charts
        now={now}
        scrub={(pos) => {
          stop();
          go(pos);
        }}
      />

      <section className={s.log} aria-label="Log">
        <ol>
          {stops.map((p, i) => (
            <li key={p.id} data-past={i <= passed} data-on={i === passed}>
              <button
                type="button"
                aria-current={i === passed ? "step" : undefined}
                onClick={() => {
                  stop();
                  go(p.at);
                }}
              >
                <b>{p.name}</b>
                <span>
                  {days[samples[p.at].day].name}, {clock(samples[p.at].time)}
                </span>
                <em>{p.note}</em>
              </button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
