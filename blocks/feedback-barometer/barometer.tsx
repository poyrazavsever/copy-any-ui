"use client";

import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import {
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./feedback-barometer.module.css";
import { drawSky, skyColours } from "./sky";
import { angleOf, indexOf, sweep, weathers, week } from "./weather";

/** A point on the dial, in thousandths of its width. Rounded, so server and browser agree. */
const polar = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(500 + Math.sin(a) * r).toFixed(1)} ${(500 - Math.cos(a) * r).toFixed(1)}`;
};
const arc = (from: number, to: number, r: number) =>
  `M${polar(from, r)}A${r} ${r} 0 0 ${to > from ? 1 : 0} ${polar(to, r)}`;

const ticks = Array.from({ length: 49 }, (_, i) => angleOf(i / 48));
const mainTicks = ticks.filter((_, i) => i % 12 === 0);
const someTicks = ticks.filter((_, i) => i % 12 && i % 3 === 0);
const fineTicks = ticks.filter((_, i) => i % 3);
const strokes = (list: number[], from: number, to: number) =>
  list.map((a) => `M${polar(a, from)}L${polar(a, to)}`).join("");

function Dial({ now }: { now: number }) {
  return (
    <svg viewBox="0 0 1000 1000" className={s.dial} aria-hidden="true">
      <path d={strokes(fineTicks, 452, 464)} className={s.fine} />
      <path d={strokes(someTicks, 444, 464)} className={s.fine} />
      <path d={strokes(mainTicks, 434, 464)} className={s.main} />
      {weathers.map((w, i) => {
        const a = angleOf(i / 4);
        return (
          <g key={w.name}>
            <path id={`barometer-${i}`} d={arc(a - 34, a + 34, 378)} fill="none" />
            <text className={s.word} data-on={now === i}>
              <textPath href={`#barometer-${i}`} startOffset="50%" textAnchor="middle">
                {w.name}
              </textPath>
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function Barometer() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dial = useRef<HTMLDivElement>(null);
  const needle = useRef<HTMLDivElement>(null);
  const said = useRef<HTMLHeadingElement>(null);
  const goal = useRef(0.5);
  const held = useRef(false);
  const kick = useRef<(speed?: number) => void>(() => {});
  const [value, setValue] = useState(0.5);
  const [reason, setReason] = useState("");
  const [sent, setSent] = useState(false);
  const now = indexOf(value);
  const w = weathers[now];

  useEffect(() => {
    const el = root.current;
    const sheet = canvas.current;
    const c = sheet?.getContext("2d");
    const hand = needle.current;
    if (!el || !sheet || !c || !hand) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let at = goal.current;
    let speed = 0;
    let time = 4;
    let strike = 0;
    let nextStrike = 5.4;
    let last = 0;
    let painted = 0;
    let frame = 0;
    let seen = true;
    let w = 0;
    let h = 0;

    const paint = () => {
      const quiver = calm.matches
        ? 0
        : Math.max(0, 0.22 - at) * 0.022 * Math.sin(time * 31) * Math.sin(time * 7.3);
      hand.style.transform = `rotate(${angleOf(at + quiver).toFixed(3)}deg)`;
      drawSky(c, w, h, at, time, strike);
      el.style.setProperty("--sky-glow", skyColours(at).glow);
    };

    const step = (t: number) => {
      frame = 0;
      const dt = Math.min(0.04, (t - last) / 1000 || 0.016);
      last = t;
      if (calm.matches) {
        at = goal.current;
        strike = at < 0.12 ? 0.7 : 0;
        paint();
        return;
      }
      // Two small steps a frame keep the spring steady. In the hand it is damped, let go it quivers.
      for (let i = 0; i < 2; i++) {
        const pull = held.current ? 150 : 190;
        const drag = held.current ? 17 : 7.5;
        speed += ((goal.current - at) * pull - speed * drag) * (dt / 2);
        at += speed * (dt / 2);
      }
      time += dt * (1 + Math.min(3, Math.abs(speed) * 2));
      strike = Math.max(0, strike - dt * 1.5);
      if (at < 0.13 && time > nextStrike) {
        strike = 1;
        nextStrike = time + 5.5;
      }
      const moving = held.current || Math.abs(speed) > 0.002 || strike > 0;
      // Clouds that only drift do not need every frame.
      if (moving || t - painted > 38) {
        painted = t;
        paint();
      }
      if (seen) frame = requestAnimationFrame(step);
    };

    const wake = () => {
      if (frame || !seen) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    kick.current = (push = 0) => {
      speed += push;
      wake();
    };

    const fit = () => {
      const sharp = Math.min(1.5, devicePixelRatio || 1);
      w = el.clientWidth;
      h = el.clientHeight;
      sheet.width = Math.round(w * sharp);
      sheet.height = Math.round(h * sharp);
      c.setTransform(sharp, 0, 0, sharp, 0, 0);
      paint();
    };
    const size = new ResizeObserver(fit);
    size.observe(el);
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      wake();
    });
    eye.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      eye.disconnect();
    };
  }, []);

  function turn(v: number) {
    const next = Math.max(0, Math.min(1, v));
    goal.current = next;
    setValue(next);
    // A suggested reason belongs to its own weather, words typed by hand stay.
    if (indexOf(next) !== now && w.reasons.includes(reason)) setReason("");
    kick.current();
  }

  function point(e: PointerEvent) {
    const r = dial.current?.getBoundingClientRect();
    if (!r) return;
    const x = e.clientX - (r.left + r.width / 2);
    const y = r.top + r.width / 2 - e.clientY;
    if (Math.hypot(x, y) < 24) return;
    let a = (Math.atan2(x, y) * 180) / Math.PI;
    // Below the hub the needle stays at the end it is nearest to.
    if (Math.abs(a) > sweep) a = Math.sign(goal.current - 0.5 || a) * sweep;
    turn(a / sweep / 2 + 0.5);
  }

  function down(e: PointerEvent<HTMLElement>) {
    if (e.button || sent) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    held.current = true;
    point(e);
  }
  function move(e: PointerEvent) {
    if (held.current) point(e);
  }
  function up() {
    if (!held.current) return;
    held.current = false;
    kick.current(0.12);
  }
  const drag = { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up };

  function keys(e: KeyboardEvent) {
    if (sent) return;
    const by: Record<string, number> = {
      ArrowRight: goal.current + 0.05,
      ArrowUp: goal.current + 0.05,
      ArrowLeft: goal.current - 0.05,
      ArrowDown: goal.current - 0.05,
      PageUp: (now + 1) / 4,
      PageDown: (now - 1) / 4,
      Home: 0,
      End: 1,
    };
    if (!(e.key in by)) return;
    e.preventDefault();
    turn(by[e.key]);
  }

  function send(e: FormEvent) {
    e.preventDefault();
    setSent(true);
    requestAnimationFrame(() => said.current?.focus({ preventScroll: true }));
  }

  function again() {
    setSent(false);
    requestAnimationFrame(() => needle.current?.querySelector("button")?.focus());
  }

  return (
    <div className={s.stage} ref={root}>
      <div className={s.sky} aria-hidden="true">
        <canvas ref={canvas} />
      </div>
      <div className={s.face} ref={dial}>
        <Dial now={now} />

        <div className={s.fan} data-open={sent} aria-hidden="true">
          {week.map((v, i) => (
            <i
              key={v}
              style={
                {
                  "--to": `${angleOf(v)}deg`,
                  "--from": `${angleOf(value)}deg`,
                  transitionDelay: sent ? `${i * 22}ms` : "0ms",
                } as CSSProperties
              }
            />
          ))}
        </div>

        <div className={s.glass} {...drag} data-still={sent} />
        <div className={s.needle} ref={needle}>
          <svg viewBox="0 0 100 1000" aria-hidden="true">
            <path d="M47.8 500 49.6 148h0.8L52.2 500z" />
            <path d="M46.5 500h7l2 52a5.5 5.5 0 0 1-11 0z" />
          </svg>
          <button
            type="button"
            role="slider"
            aria-label="How was your visit"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(value * 100)}
            aria-valuetext={w.name}
            aria-disabled={sent}
            onKeyDown={keys}
            {...drag}
          >
            <span>
              <ChevronLeft aria-hidden="true" />
              <ChevronRight aria-hidden="true" />
            </span>
          </button>
        </div>
        <span className={s.hub} aria-hidden="true" />

        {sent ? (
          <div className={s.panel} data-sent>
            <h2 ref={said} tabIndex={-1}>
              {w.thanks}
            </h2>
            <p>{w.after}</p>
            <p>The thin needles are this week’s other {week.length} visits.</p>
            <button type="button" className={s.again} onClick={again}>
              Change my answer
            </button>
          </div>
        ) : (
          <form className={s.panel} onSubmit={send}>
            <h2 id="barometer-title">How was your visit?</h2>
            <label htmlFor="barometer-why" key={w.ask} className={s.ask}>
              {w.ask}
            </label>
            <div className={s.reasons} key={w.name}>
              {w.reasons.map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={reason === r}
                  onClick={() => setReason(reason === r ? "" : r)}
                >
                  {r}
                </button>
              ))}
            </div>
            <div className={s.line}>
              <input
                id="barometer-why"
                type="text"
                maxLength={90}
                autoComplete="off"
                placeholder="Say it in one line"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <button type="submit">
                Send
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
          </form>
        )}

        <p className={s.maker}>Cobb &amp; Daughter Repairs</p>
      </div>
    </div>
  );
}
