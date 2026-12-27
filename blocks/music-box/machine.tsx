"use client";

import {
  memo,
  type PointerEvent,
  type RefObject,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import s from "./music-box.module.css";
import type { makeComb } from "./sound";
import { has, letter, NOTES, noteName, STEPS, type Tune } from "./tune";

/*
 * The strip lies flat, runs up over the cylinder and passes under the comb. `turned` counts the
 * steps that have gone by; every drawing and every sound is worked out from that one number.
 */

const WIDE = 46;
const HIGH = 34;
const EDGE = 26;
export const BOX = { w: EDGE * 2 + WIDE * NOTES, h: 836 };
/** The front of the cylinder: below this line the strip is flat. */
const FRONT = 268;
const R = 100;
/** Where the teeth end, in steps past the front. */
const TIP = -2.65;
const TIP_Y = FRONT - R * Math.sin((-TIP * HIGH) / R);
/** A pin starts to lift its tooth this many steps before it lets go. */
const LIFT = 0.44;
const PIN = 11;
/** Steps for one turn of the handle. */
const GEAR = 8;
const CRANK = { w: 230, h: 330, x: 100, y: 165, r: 128 };

const n = (v: number) => Math.round(v * 100) / 100;
const mod = (v: number, by: number) => ((v % by) + by) % by;
const xOf = (note: number) => EDGE + (note + 0.5) * WIDE;

/** Where a point of the strip is seen, `at` steps below the front of the cylinder. */
function place(at: number) {
  if (at >= 0) return { y: FRONT + at * HIGH, up: 0, flat: 1 };
  const angle = (-at * HIGH) / R;
  return { y: FRONT - R * Math.sin(angle), up: Math.sin(angle), flat: Math.cos(angle) };
}

const toothTop = (note: number) => 58 + note * 4.1;
function tooth(note: number, lift: number) {
  const x = xOf(note);
  const top = toothTop(note);
  const tip = TIP_Y + 3 - lift * 17;
  const [a, b] = [17, 9 + lift * 1.6];
  const mid = n(top + (tip - top) * 0.55);
  return `M${x - a} ${n(top)}Q${n(x - a + 1)} ${mid} ${n(x - b)} ${n(tip - 5)}Q${n(x - b)} ${n(tip)} ${n(x - b + 5)} ${n(tip)}H${n(x + b - 5)}Q${n(x + b)} ${n(tip)} ${n(x + b)} ${n(tip - 5)}Q${n(x + a - 1)} ${mid} ${x + a} ${n(top)}Z`;
}

/** Rows are drawn twice, so the strip has no end. */
const COPIES = Array.from({ length: STEPS * 2 }, (_, i) => ({ id: `row${i}`, step: i % STEPS, i }));
const TEETH = Array.from({ length: NOTES }, (_, note) => note);
const LAST = 16;
const FIRST = (-Math.PI / 2) * (R / HIGH);

function rowPlace(i: number, turned: number) {
  const span = STEPS * 2;
  const at = mod(i + 0.5 - turned + 5, span) - 5;
  return { at, seen: at > FIRST && at < LAST + 0.6, ...place(at) };
}
const liftAt = (away: number) => (away > 0 && away < LIFT ? 1 - away / LIFT : 0);

/** How far each tooth is lifted while everything stands still. */
function lifts(tune: Tune, turned: number) {
  const away = mod(TIP * -1 - 0.5 - turned, 1);
  const step = mod(Math.floor(turned + TIP - 0.5) + 1, STEPS);
  return TEETH.map((note) => (has(tune, step, note) ? liftAt(away) : 0));
}

const Paints = memo(function Paints() {
  return (
    <defs>
      <linearGradient
        id="mb-skin"
        gradientUnits="userSpaceOnUse"
        y1={FRONT - R}
        y2={FRONT + 250}
        x2="0"
      >
        <stop offset="0" stopColor="#7c3040" />
        <stop offset="0.06" stopColor="#b75f6b" />
        <stop offset="0.15" stopColor="#f3b3b0" />
        <stop offset="0.21" stopColor="#ffe3dc" />
        <stop offset="0.29" stopColor="#eda9a6" />
        <stop offset="0.5" stopColor="#dd8d8f" />
        <stop offset="1" stopColor="#e39a99" />
      </linearGradient>
      <linearGradient id="mb-across" x1="0" x2="1">
        <stop offset="0" stopColor="#7c3040" stopOpacity="0.3" />
        <stop offset="0.07" stopColor="#fff" stopOpacity="0.16" />
        <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.93" stopColor="#7c3040" stopOpacity="0.06" />
        <stop offset="1" stopColor="#7c3040" stopOpacity="0.32" />
      </linearGradient>
      <radialGradient id="mb-pin" cx="0.36" cy="0.3" r="0.75">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.4" stopColor="#ffe9c9" />
        <stop offset="1" stopColor="#c98a4d" />
      </radialGradient>
      <linearGradient id="mb-tooth" gradientUnits="userSpaceOnUse" y1="58" y2={TIP_Y} x2="0">
        <stop offset="0" stopColor="#5d7ca8" />
        <stop offset="0.55" stopColor="#8fadd0" />
        <stop offset="0.9" stopColor="#dbe8f5" />
        <stop offset="1" stopColor="#6e8db6" />
      </linearGradient>
      <linearGradient id="mb-bar" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#a9c3df" />
        <stop offset="0.06" stopColor="#4d6d9b" />
        <stop offset="0.6" stopColor="#36547f" />
        <stop offset="1" stopColor="#4a6a97" />
      </linearGradient>
      <linearGradient id="mb-rod" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5c7ba6" />
        <stop offset="0.3" stopColor="#e6eff8" />
        <stop offset="0.65" stopColor="#7c9ac0" />
        <stop offset="1" stopColor="#2c4870" />
      </linearGradient>
      <linearGradient id="mb-grip" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8f2745" />
        <stop offset="0.28" stopColor="#d9617c" />
        <stop offset="0.6" stopColor="#8a1f3e" />
        <stop offset="1" stopColor="#4d0c22" />
      </linearGradient>
      <clipPath id="mb-window">
        <rect y={FRONT - R - 14} width={BOX.w} height={R + 14 + LAST * HIGH} />
      </clipPath>
    </defs>
  );
});

/** One step of the strip: dimples where a pin can go, and the pins. */
const Row = memo(function Row({ row }: { row: number }) {
  const notes = TEETH.filter((note) => (row >> note) & 1);
  return (
    <>
      <g data-part="base">
        <path
          d={`M${xOf(0)} 0H${xOf(NOTES - 1) + 1}`}
          className={s.dimples}
          strokeDasharray={`0 ${WIDE}`}
        />
        {notes.map((note) => (
          <ellipse key={note} cx={xOf(note) + 3} cy="5" rx="12" ry="11" className={s.cast} />
        ))}
      </g>
      <g data-part="stem">
        {notes.map((note) => (
          <rect key={note} x={xOf(note) - 6} y="-1" width="12" height="1" className={s.stem} />
        ))}
      </g>
      <g data-part="head">
        {notes.map((note) => (
          <circle key={note} cx={xOf(note)} r="9.5" fill="url(#mb-pin)" />
        ))}
      </g>
    </>
  );
});

/** The handle on the axle, seen a little from the side, so its circle is a narrow oval. */
const Crank = memo(function Crank({ box }: { box: RefObject<SVGSVGElement | null> }) {
  const a = 0.7;
  const x = n(CRANK.x - 0.36 * CRANK.r * Math.cos(a));
  const y = n(CRANK.y - CRANK.r * Math.sin(a));
  return (
    <svg ref={box} viewBox={`0 0 ${CRANK.w} ${CRANK.h}`} aria-hidden="true">
      <rect x="0" y={CRANK.y - 11} width={CRANK.x} height="22" fill="url(#mb-rod)" />
      <rect x="18" y={CRANK.y - 24} width="26" height="48" rx="7" fill="url(#mb-rod)" />
      <path data-part="arm" d={`M${CRANK.x} ${CRANK.y}L${x} ${y}`} className={s.arm} />
      <ellipse cx={CRANK.x} cy={CRANK.y} rx="13" ry="20" className={s.hub} />
      <ellipse cx={CRANK.x + 4} cy={CRANK.y} rx="7" ry="12" className={s.nut} />
      <g data-part="grip" transform={`translate(${x} ${y})`}>
        <ellipse rx="12" ry="18" className={s.hub} />
        <rect x="8" y="-10" width="16" height="20" fill="url(#mb-rod)" />
        <path
          d="M20-19Q22-24 30-25C54-28 76-32 92-28Q110-23 110 0Q110 23 92 28C76 32 54 28 30 25Q22 24 20 19Z"
          fill="url(#mb-grip)"
        />
      </g>
    </svg>
  );
});

export type MachineHandle = { push: (force: number) => void; motor: (on: boolean) => void };

type Props = {
  tune: Tune;
  comb: ReturnType<typeof makeComb>;
  handle: RefObject<MachineHandle | null>;
  onPin: (step: number, note: number, on: boolean, fresh: boolean) => void;
  onSpeed: (stepsPerMinute: number) => void;
  onMotor: (on: boolean) => void;
};

export function Machine({ tune, comb, handle, onPin, onSpeed, onMotor }: Props) {
  const box = useRef<SVGSVGElement>(null);
  const crank = useRef<SVGSVGElement>(null);
  const cells = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const now = useRef({ tune, onSpeed, onMotor });
  now.current = { tune, onSpeed, onMotor };
  const mark = useRef<{ step: number; note: number; typed: boolean } | null>(null);
  const wheel = useRef({ turned: 0, speed: 0, held: false, motor: false, pull: 0, last: 3.2 });
  const shake = useRef<number[]>(TEETH.map(() => 0));
  const wake = useRef<() => void>(() => {});
  const [spot, setSpot] = useState<{ step: number; note: number } | null>(null);
  const [cursor, setCursor] = useState({ step: 0, note: 7 });
  const [typed, setTyped] = useState(false);
  const paint = useRef<{ on: boolean; last: string } | null>(null);
  const turn = useRef<{ id: number; angle: number; moved: number } | null>(null);

  useEffect(() => {
    const svg = box.current;
    const side = crank.current;
    if (!svg || !side) return;
    const rows = [...svg.querySelectorAll<SVGGElement>("[data-row]")].map((g) => ({
      g,
      base: g.querySelector('[data-part="base"]'),
      stem: g.querySelector('[data-part="stem"]'),
      head: g.querySelector('[data-part="head"]'),
    }));
    const beats = [...svg.querySelectorAll<SVGGElement>("[data-beat]")];
    const teeth = [...svg.querySelectorAll<SVGPathElement>("[data-tooth]")];
    const shines = [...svg.querySelectorAll<SVGPathElement>("[data-shine]")];
    const ring = svg.querySelector('[data-part="mark"]');
    const arm = side.querySelector('[data-part="arm"]');
    const grip = side.querySelector('[data-part="grip"]');
    const w = wheel.current;
    const quiet = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let before = 0;
    let seen = true;
    let told = -1;

    const draw = () => {
      rows.forEach(({ g, base, stem, head }, i) => {
        const p = rowPlace(i, w.turned);
        g.setAttribute("visibility", p.seen ? "visible" : "hidden");
        if (!p.seen) return;
        base?.setAttribute(
          "transform",
          `translate(0 ${n(p.y)}) scale(1 ${n(Math.max(0.02, p.flat))})`,
        );
        stem?.setAttribute("transform", `translate(0 ${n(p.y)}) scale(1 ${n(p.up * PIN)})`);
        head?.setAttribute("transform", `translate(0 ${n(p.y - p.up * PIN)})`);
      });
      beats.forEach((g, i) => {
        const p = rowPlace(i * 4 - 0.5, w.turned);
        g.setAttribute("transform", `translate(0 ${n(p.y)})`);
        g.setAttribute("visibility", p.seen ? "visible" : "hidden");
      });
      const up = lifts(now.current.tune, w.turned);
      const t = performance.now() / 1000;
      up.forEach((lift, note) => {
        const swing = quiet.matches ? 0 : shake.current[note] * Math.sin(t * (92 + note * 5));
        const d = tooth(note, Math.max(-0.5, lift + swing * 0.55));
        teeth[note]?.setAttribute("d", d);
        shines[note]?.setAttribute("d", d);
        shines[note]?.setAttribute(
          "opacity",
          `${n(Math.min(0.85, lift * 0.5 + shake.current[note] * 0.8))}`,
        );
      });
      const a = (w.turned / GEAR) * Math.PI * 2 + 0.7;
      const x = n(CRANK.x - 0.36 * CRANK.r * Math.cos(a));
      const y = n(CRANK.y - CRANK.r * Math.sin(a));
      arm?.setAttribute("d", `M${CRANK.x} ${CRANK.y}L${x} ${y}`);
      grip?.setAttribute("transform", `translate(${x} ${y})`);
      const m = mark.current;
      const at = m ? mod(m.step + 0.5 - w.turned + 2, STEPS) - 2 : 0;
      ring?.setAttribute("visibility", m && (m.typed || w.speed === 0) ? "visible" : "hidden");
      if (m) {
        const p = place(at);
        const tall = n(Math.max(0.1, p.flat));
        ring?.setAttribute("transform", `translate(${xOf(m.note)} ${n(p.y)}) scale(1 ${tall})`);
        ring?.setAttribute("data-typed", `${m.typed}`);
      }
    };

    const tick = (stamp: number) => {
      const dt = Math.min(0.05, before ? (stamp - before) / 1000 : 1 / 60);
      before = stamp;
      if (w.held) {
        // The hand leads, the weight of the drum follows. It only goes one way.
        const want = Math.max(0, Math.min(17, w.pull / dt));
        w.pull = 0;
        w.speed += (want - w.speed) * Math.min(1, dt * 14);
      } else if (w.motor) {
        w.speed += (w.last - w.speed) * Math.min(1, dt * 3);
      } else {
        w.speed = Math.max(0, w.speed - (w.speed * 0.34 + 0.5) * dt);
      }
      if (w.held || w.motor) {
        if (w.speed > 1.6) w.last += (Math.min(9, w.speed) - w.last) * Math.min(1, dt * 1.5);
      }
      const from = w.turned;
      let to = from + ((w.speed * dt) / (Math.PI * 2)) * GEAR;
      if (!w.held && !w.motor && w.speed < 0.35) {
        // The last bit of the way: come to rest with a whole step in front.
        const part = from - Math.floor(from);
        const goal = part <= -TIP - 2.5 ? Math.floor(from) : Math.ceil(from);
        to = from + (goal - from) * Math.min(1, dt * 7);
        if (Math.abs(goal - to) < 0.002) {
          to = goal;
          w.speed = 0;
        }
      }
      // A step lets go when its pins pass the ends of the teeth.
      const mark = (v: number) => Math.floor(v + TIP + 0.5);
      for (let k = mark(from) + 1; k <= mark(to); k++) {
        const row = now.current.tune[mod(k - 1, STEPS)];
        for (const note of TEETH) {
          if (!((row >> note) & 1)) continue;
          comb.pluck(note, Math.min(1, 0.62 + w.speed * 0.05));
          shake.current[note] = 1;
        }
      }
      w.turned = to;
      let alive = false;
      shake.current = shake.current.map((v) => {
        const next = v * Math.exp(-dt * 4.2);
        if (next > 0.02) alive = true;
        return next > 0.02 ? next : 0;
      });
      draw();
      const pace = w.speed < 0.35 ? 0 : Math.round(((w.speed / (Math.PI * 2)) * GEAR * 60) / 2);
      if (pace !== told && (pace === 0 || Math.abs(pace - told) > 1)) {
        told = pace;
        now.current.onSpeed(pace);
      }
      const resting = !w.held && !w.motor && w.speed === 0 && w.turned % 1 === 0 && !alive;
      frame = resting ? 0 : requestAnimationFrame(tick);
    };
    const sleep = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      w.speed = 0;
      w.held = false;
      if (w.motor) {
        w.motor = false;
        now.current.onMotor(false);
      }
      now.current.onSpeed(0);
      told = 0;
    };
    wake.current = () => {
      if (frame || !seen || document.hidden) return;
      before = 0;
      frame = requestAnimationFrame(tick);
    };
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (!seen) sleep();
    });
    watch.observe(svg);
    const hidden = () => document.hidden && sleep();
    document.addEventListener("visibilitychange", hidden);
    draw();
    // On a phone only part of the comb fits: begin with the teeth that carry the tune.
    const view = scroller.current;
    if (view) view.scrollLeft = ((xOf(7) - WIDE * 0.7) / BOX.w) * svg.clientWidth;
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [comb]);

  // New pins under the comb lift their teeth at once.
  // biome-ignore lint/correctness/useExhaustiveDependencies: a changed tune is the reason to draw
  useEffect(() => wake.current(), [tune]);

  const push = (force: number) => {
    comb.wake();
    wheel.current.speed = Math.min(14, wheel.current.speed + force);
    wake.current();
  };
  const motor = (on: boolean) => {
    if (on) comb.wake();
    wheel.current.motor = on;
    onMotor(on);
    wake.current();
  };
  useImperativeHandle(handle, () => ({ push, motor }));

  /* ---------- pins ---------- */
  const find = (e: PointerEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return null;
    const x = ((e.clientX - r.left) / r.width) * BOX.w;
    const y = ((e.clientY - r.top) / r.height) * BOX.h;
    const note = Math.floor((x - EDGE) / WIDE);
    if (note < 0 || note >= NOTES || y < TIP_Y + 14 || y > FRONT + LAST * HIGH) return null;
    const at = y >= FRONT ? (y - FRONT) / HIGH : -(Math.asin((FRONT - y) / R) * R) / HIGH;
    return { step: mod(Math.floor(at + wheel.current.turned), STEPS), note };
  };
  const press = (e: PointerEvent) => {
    if (e.button !== 0 || e.pointerType === "touch") return;
    const cell = find(e);
    if (!cell) return;
    e.preventDefault();
    const on = !has(tune, cell.step, cell.note);
    paint.current = { on, last: `${cell.step} ${cell.note}` };
    e.currentTarget.setPointerCapture(e.pointerId);
    setTyped(false);
    setCursor(cell);
    onPin(cell.step, cell.note, on, true);
  };
  const glide = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    const cell = find(e);
    if (cell?.step !== spot?.step || cell?.note !== spot?.note) setSpot(cell);
    const brush = paint.current;
    if (!brush || !cell || brush.last === `${cell.step} ${cell.note}`) return;
    brush.last = `${cell.step} ${cell.note}`;
    onPin(cell.step, cell.note, brush.on, false);
  };

  /* ---------- handle ---------- */
  const angleOf = (e: PointerEvent) => {
    const r = crank.current?.getBoundingClientRect();
    if (!r) return 0;
    const x = ((e.clientX - r.left) / r.width) * CRANK.w - CRANK.x - 34;
    const y = ((e.clientY - r.top) / r.height) * CRANK.h - CRANK.y;
    return Math.atan2(-y, -x / 0.6);
  };
  const letGo = (e: PointerEvent) => {
    const t = turn.current;
    if (!t || t.id !== e.pointerId) return;
    turn.current = null;
    wheel.current.held = false;
    if (t.moved < 0.12) push(3.4);
    wake.current();
  };

  const first = lifts(tune, 0);
  const shown = typed ? cursor : spot;
  useEffect(() => {
    mark.current = shown && { ...shown, typed };
    wake.current();
  }, [shown, typed]);

  return (
    <div className={s.machine}>
      <section ref={scroller} className={s.scroll} aria-label="Strip and comb">
        <div className={s.bed}>
          <svg
            ref={box}
            viewBox={`0 0 ${BOX.w} ${BOX.h}`}
            className={s.box}
            aria-hidden="true"
            onPointerDown={press}
            onPointerMove={glide}
            onPointerUp={() => {
              paint.current = null;
            }}
            onPointerCancel={() => {
              paint.current = null;
            }}
            onPointerLeave={() => setSpot(null)}
            onClick={(e) => {
              // Touch comes here only when it was a tap and not a scroll.
              const touch = e.nativeEvent as unknown as globalThis.PointerEvent;
              if (touch.pointerType !== "touch") return;
              const cell = find(e as unknown as PointerEvent);
              if (cell) onPin(cell.step, cell.note, !has(tune, cell.step, cell.note), true);
            }}
          >
            <Paints />
            <path
              d={`M4 ${FRONT + LAST * HIGH}V${FRONT - R + 8}Q4 ${FRONT - R} 12 ${FRONT - R}H${BOX.w - 12}Q${BOX.w - 4} ${FRONT - R} ${BOX.w - 4} ${FRONT - R + 8}V${FRONT + LAST * HIGH}Z`}
              fill="url(#mb-skin)"
            />
            <rect
              x="4"
              y={FRONT - R}
              width={BOX.w - 8}
              height={R + LAST * HIGH}
              fill="url(#mb-across)"
            />
            <g clipPath="url(#mb-window)">
              {COPIES.filter(({ i }) => i % 4 === 0).map(({ id, i }) => {
                const p = rowPlace(i - 0.5, 0);
                return (
                  <g
                    key={id}
                    data-beat=""
                    transform={`translate(0 ${n(p.y)})`}
                    visibility={p.seen ? "visible" : "hidden"}
                  >
                    <path d={`M4 0H${BOX.w - 4}`} className={s.beat} />
                  </g>
                );
              })}
              <rect
                data-part="mark"
                x={-WIDE / 2 + 2}
                y={-HIGH / 2 + 2}
                width={WIDE - 4}
                height={HIGH - 4}
                rx="9"
                className={s.mark}
                visibility="hidden"
              />
              {COPIES.map(({ id, step, i }) => {
                const p = rowPlace(i, 0);
                return (
                  <g key={id} data-row="" visibility={p.seen ? "visible" : "hidden"}>
                    <Row row={tune[step]} />
                  </g>
                );
              })}
            </g>
            <path
              d={TEETH.map((note) => `M${xOf(note) - 9} ${n(TIP_Y + 5)}h18v7q-9 5-18 0z`).join("")}
              className={s.under}
            />
            {TEETH.map((note) => (
              <g key={note}>
                <path
                  data-tooth=""
                  d={tooth(note, first[note])}
                  fill="url(#mb-tooth)"
                  className={s.tooth}
                />
                <path
                  data-shine=""
                  d={tooth(note, first[note])}
                  fill="#fff"
                  opacity={n(first[note] * 0.5)}
                />
              </g>
            ))}
            <path
              d={`M10 0H${BOX.w - 10}Q${BOX.w} 0 ${BOX.w} 10V${n(toothTop(NOTES) + 6)}Q${BOX.w} ${n(toothTop(NOTES) + 14)} ${BOX.w - 9} ${n(toothTop(NOTES) + 13)}L9 ${n(toothTop(0) + 7)}Q0 ${n(toothTop(0) + 6)} 0 ${n(toothTop(0) - 4)}V10Q0 0 10 0Z`}
              fill="url(#mb-bar)"
            />
            {TEETH.map((note) => (
              <text
                key={note}
                x={xOf(note)}
                y={n(toothTop(note) - 14)}
                className={s.letter}
                data-c={note % 7 === 0}
              >
                {letter(note)}
              </text>
            ))}
            <rect
              x="-2"
              y={FRONT + LAST * HIGH - 4}
              width={BOX.w + 4}
              height="20"
              rx="10"
              fill="url(#mb-rod)"
            />
          </svg>
          {/* biome-ignore lint/a11y/useSemanticElements: a transparent layer over the drawing, not a table of data */}
          <div
            ref={cells}
            role="grid"
            aria-label="Pins. Arrow keys move, space sets or takes a pin."
            aria-rowcount={STEPS}
            aria-colcount={NOTES}
            className={s.cells}
            onKeyDown={(e) => {
              const { step, note } = cursor;
              const to = {
                ArrowUp: { step: mod(step - 1, STEPS), note },
                ArrowDown: { step: mod(step + 1, STEPS), note },
                ArrowLeft: { step, note: Math.max(0, note - 1) },
                ArrowRight: { step, note: Math.min(NOTES - 1, note + 1) },
                Home: { step, note: 0 },
                End: { step, note: NOTES - 1 },
                PageUp: { step: mod(step - 4, STEPS), note },
                PageDown: { step: mod(step + 4, STEPS), note },
              }[e.key];
              if (to) {
                e.preventDefault();
                setTyped(true);
                setCursor(to);
                cells.current
                  ?.querySelector<HTMLElement>(`[data-cell="${to.step}-${to.note}"]`)
                  ?.focus();
              } else if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                onPin(step, note, !has(tune, step, note), true);
              }
            }}
            onFocus={() => setTyped(true)}
            onBlur={() => setTyped(false)}
          >
            {tune.map((row, step) => (
              // biome-ignore lint/a11y/useSemanticElements: a transparent layer over the drawing, not a table of data
              // biome-ignore lint/a11y/useFocusableInteractive: the cells of the grid take the focus
              // biome-ignore lint/suspicious/noArrayIndexKey: a step is its place in the tune
              <div key={step} role="row" aria-rowindex={step + 1}>
                {TEETH.map((note) => (
                  // biome-ignore lint/a11y/useSemanticElements: a transparent layer over the drawing, not a table of data
                  <div
                    key={note}
                    role="gridcell"
                    data-cell={`${step}-${note}`}
                    tabIndex={cursor.step === step && cursor.note === note ? 0 : -1}
                    aria-selected={((row >> note) & 1) === 1}
                    aria-label={`Step ${step + 1}, ${noteName(note)}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
      <button
        type="button"
        className={s.crank}
        aria-label="Turn the handle"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          comb.wake();
          if (wheel.current.motor) motor(false);
          turn.current = { id: e.pointerId, angle: angleOf(e), moved: 0 };
          wheel.current.held = true;
          wheel.current.pull = 0;
          e.currentTarget.setPointerCapture(e.pointerId);
          wake.current();
        }}
        onPointerMove={(e) => {
          const t = turn.current;
          if (!t || t.id !== e.pointerId) return;
          const angle = angleOf(e);
          const by = mod(angle - t.angle + Math.PI, Math.PI * 2) - Math.PI;
          t.angle = angle;
          t.moved += Math.abs(by);
          wheel.current.pull += by;
        }}
        onPointerUp={letGo}
        onPointerCancel={letGo}
        onKeyDown={(e) => {
          if (e.key !== " " && e.key !== "Enter") return;
          e.preventDefault();
          push(e.repeat ? 0.35 : 2.4);
        }}
        onClick={(e) => {
          // A click without a pointer comes from assistive technology.
          if (e.detail === 0) push(3.4);
        }}
      >
        <Crank box={crank} />
      </button>
    </div>
  );
}
