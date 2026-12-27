"use client";

import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import {
  type CSSProperties,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Disc, Layer } from "./disc";
import s from "./timeline-rings.module.css";
import { char, half, outline, reach, turn } from "./wood";
import { first, last, marks, orders, stories, tell } from "./years";

const end = orders.length - 1;
const most = Math.max(...orders);
const bars = orders.map((n, i) => ({ year: first + i, orders: n }));
const told = Object.keys(stories).map(Number);
const clamp = (n: number) => Math.min(end, Math.max(0, n));
/** Years per second while the tree grows. */
const pace = 5;
/** The rail is half as wide as the drawing, so shares of it count from the pith. */
const knobAt = (p: number) => `translateX(${((reach(p, p * turn) / half) * 100).toFixed(3)}%)`;
const veilFor = (p: number) => `M${-half} ${-half}H${half}V${half}H${-half}Z${outline(p)}`;

export function Walk({ start }: { start: number }) {
  const from = start - first;
  const [at, setAt] = useState(from);
  /** Where the walk is heading. The slider answers to this one, so fast keys do not get lost. */
  const [goal, setGoal] = useState(from);
  const [playing, setPlaying] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const veil = useRef<SVGPathElement>(null);
  const rim = useRef<SVGPathElement>(null);
  const move = useRef({ p: from, to: from, frame: 0, last: 0, grow: false, still: false });
  const knob = useRef<HTMLDivElement>(null);
  const drag = useRef(false);
  const wheel = useRef(0);

  /** Puts the whole drawing at one moment: `p` years, fractions allowed. */
  const paint = useCallback((p: number) => {
    const el = stage.current;
    if (!el) return;
    // Written on the layers themselves: a variable on the stage would restyle every ring.
    for (const layer of el.querySelectorAll<SVGElement>("svg"))
      layer.style.transform = `rotate(${(-p * turn).toFixed(3)}deg)`;
    if (knob.current) knob.current.style.transform = knobAt(p);
    veil.current?.setAttribute("d", veilFor(p));
    rim.current?.setAttribute("d", outline(p, 8));
    setAt(clamp(Math.round(p)));
  }, []);

  const tick = useCallback(
    (now: number) => {
      const m = move.current;
      const dt = m.last ? Math.min(0.05, (now - m.last) / 1000) : 1 / 60;
      m.last = now;
      if (m.grow) {
        m.p = Math.min(end, m.p + dt * pace);
        setGoal(clamp(Math.round(m.p)));
        if (m.p === end) {
          m.grow = false;
          m.to = end;
          setPlaying(false);
        }
      } else {
        // Follows closely, but never faster than the eye can count.
        const step = (m.to - m.p) * (1 - Math.exp(-dt * 11));
        const cap = dt * 70;
        m.p += Math.max(-cap, Math.min(cap, step));
        if (Math.abs(m.to - m.p) < 0.004) m.p = m.to;
      }
      paint(m.p);
      if (m.grow || m.p !== m.to) m.frame = requestAnimationFrame(tick);
      else m.frame = 0;
    },
    [paint],
  );

  const run = useCallback(() => {
    const m = move.current;
    if (m.frame) return;
    m.last = 0;
    m.frame = requestAnimationFrame(tick);
  }, [tick]);

  const walk = useCallback(
    (to: number) => {
      const m = move.current;
      m.grow = false;
      m.to = clamp(to);
      setGoal(Math.round(m.to));
      setPlaying(false);
      if (m.still) {
        m.p = Math.round(m.to);
        m.to = m.p;
        paint(m.p);
      } else run();
    },
    [paint, run],
  );

  useEffect(() => {
    const m = move.current;
    m.still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = stage.current;
    if (!el) return;
    // Growing stops when nobody can see it.
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && m.grow) walk(Math.round(m.p));
    });
    seen.observe(el);
    // The wheel walks the years only after somebody took hold of the wood, and lets go at both ends.
    const roll = (e: globalThis.WheelEvent) => {
      if (!el.contains(document.activeElement) || e.ctrlKey) return;
      const by = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const goal = Math.round(m.to);
      if ((by > 0 && goal === 0) || (by < 0 && goal === end)) return;
      e.preventDefault();
      wheel.current += by;
      const years = Math.trunc(wheel.current / 40);
      if (!years) return;
      wheel.current -= years * 40;
      walk(goal - years);
    };
    el.addEventListener("wheel", roll, { passive: false });
    return () => {
      seen.disconnect();
      el.removeEventListener("wheel", roll);
      cancelAnimationFrame(m.frame);
      m.frame = 0;
    };
  }, [walk]);

  /** The year whose ring lies under the pointer, measured from the pith. */
  const yearUnder = (e: PointerEvent) => {
    const el = stage.current;
    if (!el) return 0;
    const b = el.getBoundingClientRect();
    const far = Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2);
    const r = (far / b.width) * 2 * half;
    const p = move.current.p;
    for (let i = 0; i <= end; i++) if (reach(i, p * turn) >= r) return i;
    return end;
  };

  const play = () => {
    const m = move.current;
    if (playing) {
      walk(Math.round(m.p));
      return;
    }
    if (m.still) {
      walk(m.p >= end ? 0 : end);
      return;
    }
    if (m.p > end - 0.5) m.p = -0.96;
    m.grow = true;
    setPlaying(true);
    run();
  };

  const year = first + at;
  const before = told.findLast((y) => y < year);
  const after = told.find((y) => y > year);
  const mark = marks.find((m) => m.year === year);

  return (
    <>
      <div
        ref={stage}
        className={s.stage}
        data-growing={playing || undefined}
        style={{ "--turn": `${-from * turn}deg` } as CSSProperties}
        onPointerDown={(e) => {
          if (e.button) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.querySelector("input")?.focus({ preventScroll: true });
          e.preventDefault();
          drag.current = true;
          walk(yearUnder(e));
        }}
        onPointerMove={(e) => drag.current && walk(yearUnder(e))}
        onPointerUp={() => {
          drag.current = false;
        }}
        onPointerCancel={() => {
          drag.current = false;
        }}
      >
        <Disc />
        <Layer className={s.veil}>
          <path ref={veil} fillRule="evenodd" d={veilFor(from)} />
          <path ref={rim} className={s.rim} d={outline(from, 8)} />
        </Layer>
        <div className={s.lift}>
          <Layer className={s.chosen}>
            <path
              data-kind={mark?.kind}
              fillRule="evenodd"
              d={`${outline(at)}${at ? outline(at - 1) : ""}`}
            />
            {mark?.kind === "fire" && <path className={s.char} d={char} />}
          </Layer>
        </div>
        <input
          className={s.srOnly}
          type="range"
          min={first}
          max={last}
          value={first + goal}
          aria-label="Year"
          aria-valuetext={`${first + goal}, ${orders[goal]} orders`}
          onChange={(e) => walk(Number(e.target.value) - first)}
        />
        <span className={s.line} />
        <div ref={knob} className={s.rail} style={{ transform: knobAt(from) }}>
          <span className={s.knob} />
        </div>
      </div>

      <div className={s.words}>
        <h2 id="rings-title">
          Hollin Mill has {orders.length} rings, one a year. The wide ones were good.
        </h2>
        <p className={s.year} aria-hidden="true">
          {year}
        </p>
        <div className={s.story}>
          <p className={s.orders}>{orders[at]} orders</p>
          <p className={s.tale} aria-live={playing ? "off" : "polite"}>
            {tell(year)}
          </p>
        </div>
        <div
          className={s.chart}
          aria-hidden="true"
          onPointerDown={(e) => {
            const b = e.currentTarget.getBoundingClientRect();
            walk(Math.floor(((e.clientX - b.left) / b.width) * orders.length));
          }}
        >
          {bars.map((b) => (
            <i
              key={b.year}
              data-at={b.year === year || undefined}
              style={{ "--n": b.orders / most } as CSSProperties}
            />
          ))}
          {marks.map((m) => (
            <span
              key={m.year}
              data-at={m.year === year || undefined}
              style={{ "--x": (m.year - first + 0.5) / orders.length } as CSSProperties}
            >
              {m.name}
            </span>
          ))}
        </div>
        <div className={s.keys}>
          <button type="button" className={s.play} onClick={play}>
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            {playing ? "Stop here" : "Watch it grow"}
          </button>
          <button
            type="button"
            className={s.step}
            aria-label="Earlier story"
            disabled={!before}
            onClick={() => before && walk(before - first)}
          >
            <ArrowLeft aria-hidden="true" />
          </button>
          <button
            type="button"
            className={s.step}
            aria-label="Later story"
            disabled={!after}
            onClick={() => after && walk(after - first)}
          >
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  );
}
