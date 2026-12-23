"use client";

import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Bars, Line, Oxygen, Stations } from "./charts";
import s from "./dashboard-peek.module.css";

/*
 * The board is one flat plane, tilted by a single 2D matrix. u runs up to the right, v runs down to
 * the right; panels only ever slide along those two axes, or lift straight up off the plane.
 */
const A = 0.866;
const B = -0.5;
const C = 0.62;
const D = 0.72;
const DET = A * D - B * C;
const toPlane = (x: number, y: number) => ({
  u: (D * x - C * y) / DET,
  v: (A * y - B * x) / DET,
});

type Panel = {
  id: string;
  tone: "white" | "dark" | "mint";
  label: string;
  /** place and size on the plane */
  u: number;
  v: number;
  w: number;
  h: number;
  /** where it slides in from */
  from: [number, number];
  body: (run: number) => ReactNode;
};

const reading = (name: string, value: string, unit: string) => (
  <>
    <span className={s.name}>{name}</span>
    <span className={s.value}>
      {value} <small>{unit}</small>
    </span>
  </>
);

const panels: Panel[] = [
  {
    id: "flow",
    tone: "white",
    label: "Flow, 38 cubic metres a second",
    u: 330,
    v: -264,
    w: 420,
    h: 240,
    from: [1100, 0],
    body: (run) => (
      <>
        {reading("Flow", "38", "m³/s")}
        <Bars key={run} values={[22, 27, 25, 31, 44, 52, 41, 38]} max={54} tall={54} />
      </>
    ),
  },
  {
    id: "oxygen",
    tone: "white",
    label: "Dissolved oxygen at Alder Weir, 9.4 milligrams per litre. Fish need 6.",
    u: 0,
    v: 0,
    w: 640,
    h: 400,
    from: [1300, 0],
    body: (run) => (
      <>
        {reading("Dissolved oxygen", "9.4", "mg/L")}
        <span className={s.aside}>Fish need 6</span>
        <Oxygen key={run} />
      </>
    ),
  },
  {
    id: "stations",
    tone: "dark",
    label: "Water level at Alder Weir, Mill Lane, Stone Bridge, The Ferry, Low Marsh",
    u: -324,
    v: 0,
    w: 300,
    h: 400,
    from: [0, 900],
    body: (run) => (
      <>
        <span className={s.name}>Water level</span>
        <Stations key={run} />
      </>
    ),
  },
  {
    id: "rain",
    tone: "white",
    label: "Rain this week, 12 millimetres",
    u: -600,
    v: 0,
    w: 252,
    h: 400,
    from: [-900, 0],
    body: (run) => (
      <>
        {reading("Rain this week", "12", "mm")}
        <Bars key={run} values={[1, 0.4, 3, 5, 2, 0.6, 1.8]} max={5} tall={190} />
      </>
    ),
  },
  {
    id: "temperature",
    tone: "dark",
    label: "Water temperature, 11.8 degrees",
    u: 424,
    v: 424,
    w: 400,
    h: 290,
    from: [1000, 0],
    body: (run) => (
      <>
        {reading("Temperature", "11.8", "°C")}
        <Line key={run} values={[9.8, 9.4, 10.2, 11.6, 12.4, 11.9, 11.1, 11.8]} />
      </>
    ),
  },
  {
    id: "clarity",
    tone: "mint",
    label: "Clarity, you can see 2.1 metres down",
    u: 0,
    v: 424,
    w: 400,
    h: 290,
    from: [0, 900],
    body: (run) => (
      <>
        {reading("Clarity", "2.1", "m down")}
        <Line key={run} values={[1.2, 1.4, 1.3, 1.6, 1.5, 1.9, 1.8, 2.1]} fill />
      </>
    ),
  },
];

type Spring = { x: number; v: number; to: number };
const spring = (x: number): Spring => ({ x, v: 0, to: 0 });
const LIFT = 30;

export function Board() {
  const [up, setUp] = useState<string | null>(null);
  const [runs, setRuns] = useState<Record<string, number>>({});
  const root = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const slots = useRef(new Map<string, HTMLDivElement>());
  const wakeRef = useRef(() => {});
  const upRef = useRef<string | null>(null);

  const raise = useCallback((id: string | null) => {
    if (upRef.current === id) return;
    upRef.current = id;
    setUp(id);
    if (id) setRuns((r) => ({ ...r, [id]: (r[id] ?? 0) + 1 }));
    wakeRef.current();
  }, []);

  useEffect(() => {
    const el = root.current;
    const board = plane.current;
    if (!el || !board) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bodies = panels.map((p, i) => ({
      p,
      u: spring(reduced ? 0 : p.from[0]),
      v: spring(reduced ? 0 : p.from[1]),
      lift: spring(0),
      wait: reduced ? 0 : 0.1 + i * 0.09,
    }));
    let origin = { x: 0, y: 0, k: 1 };
    let pointer: { u: number; v: number } | null = null;
    let raf = 0;
    let last = 0;
    let settled = reduced;

    const draw = () => {
      for (const { p, u, v, lift } of bodies) {
        const slot = slots.current.get(p.id);
        if (!slot) continue;
        slot.style.transform = `translate(${(p.u + u.x).toFixed(2)}px, ${(p.v + v.x).toFixed(2)}px)`;
        const [shadow, card] = slot.children as unknown as HTMLElement[];
        const high = lift.x * LIFT;
        const raised = toPlane(0, -high);
        const cast = toPlane(high * 0.5, 16 + high * 0.9);
        card.style.transform = `translate(${raised.u.toFixed(2)}px, ${raised.v.toFixed(2)}px)`;
        shadow.style.transform = `translate(${cast.u.toFixed(2)}px, ${cast.v.toFixed(2)}px)`;
        slot.style.zIndex = lift.x > 0.02 ? "2" : "1";
      }
    };

    const aim = () => {
      for (const b of bodies) {
        const { p } = b;
        b.lift.to = upRef.current === p.id ? 1 : 0;
        b.u.to = 0;
        b.v.to = 0;
        if (!pointer || reduced) continue;
        // Seams open around the pointer: each panel backs off along both axes. Panels
        // further out never move less than the ones before them, so two can not run into each other.
        const du = p.u + p.w / 2 - pointer.u;
        const dv = p.v + p.h / 2 - pointer.v;
        b.u.to = 30 * Math.tanh(du / 240);
        b.v.to = 30 * Math.tanh(dv / 200);
      }
    };

    const loop = (now: number) => {
      const steps = 4;
      const dt = Math.min(0.04, (now - last) / 1000) / steps;
      last = now;
      aim();
      let calm = true;
      for (const b of bodies) {
        const [stiff, damp] = settled ? [90, 15] : [54, 13];
        for (let i = 0; i < steps; i++) {
          if (b.wait > 0) {
            b.wait -= dt;
            continue;
          }
          for (const q of [b.u, b.v]) {
            q.v += ((q.to - q.x) * stiff - q.v * damp) * dt;
            q.x += q.v * dt;
          }
          b.lift.v += ((b.lift.to - b.lift.x) * 190 - b.lift.v * 19) * dt;
          b.lift.x += b.lift.v * dt;
        }
        for (const q of [b.u, b.v]) {
          if (Math.abs(q.to - q.x) > 0.05 || Math.abs(q.v) > 0.5) calm = false;
        }
        if (Math.abs(b.lift.to - b.lift.x) > 0.002 || Math.abs(b.lift.v) > 0.02) calm = false;
      }
      if (!settled && bodies.every((b) => Math.abs(b.u.x) < 60 && Math.abs(b.v.x) < 60))
        settled = true;
      draw();
      raf = calm ? 0 : requestAnimationFrame(loop);
    };

    const wake = () => {
      if (reduced) {
        aim();
        for (const b of bodies) b.lift.x = b.lift.to;
        draw();
        return;
      }
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    wakeRef.current = wake;

    const measure = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (w < 700) {
        origin = { x: 62, y: Math.max(500, h * 0.62), k: 0.74 };
      } else {
        const k = Math.min(1.5, Math.max(0.78, w / 1440, h / 960));
        origin = { x: w * 0.4, y: h * 0.51, k };
      }
      const { x, y, k } = origin;
      board.style.transform = `matrix(${A * k}, ${B * k}, ${C * k}, ${D * k}, ${x}, ${y})`;
      board.dataset.ready = "true";
      draw();
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      pointer = toPlane(
        (e.clientX - r.left - origin.x) / origin.k,
        (e.clientY - r.top - origin.y) / origin.k,
      );
      wake();
    };
    const leave = () => {
      pointer = null;
      wake();
    };

    measure();
    wake();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      ro.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={root} className={s.board}>
      <div ref={plane} className={s.plane}>
        {panels.map((p, i) => (
          <div
            key={p.id}
            ref={(el) => {
              if (el) slots.current.set(p.id, el);
            }}
            className={s.slot}
            style={{ width: p.w, height: p.h, "--n": i } as CSSProperties}
          >
            <span className={s.shadow} />
            <button
              type="button"
              className={s.card}
              data-tone={p.tone}
              data-up={up === p.id}
              aria-label={p.label}
              onPointerEnter={(e) => e.pointerType === "mouse" && raise(p.id)}
              onPointerLeave={(e) => e.pointerType === "mouse" && raise(null)}
              onFocus={() => raise(p.id)}
              onBlur={() => raise(null)}
              onClick={() => raise(p.id)}
            >
              {p.body(runs[p.id] ?? 0)}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
