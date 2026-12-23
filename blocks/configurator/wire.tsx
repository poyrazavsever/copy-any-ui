"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
} from "react";
import s from "./configurator.module.css";

const RADIUS = 470;
const HALF = 262;

/** How far the wire bends away from its middle at a distance `a` along it. */
export const bend = (a: number) => RADIUS - Math.sqrt(RADIUS * RADIUS - a * a);

/** Place of a bead that sits `d` steps from the chosen one. */
function place(d: number) {
  const a = d * 66 + Math.tanh(d * 1.4) * 34;
  const near = Math.exp(-d * d * 1.8);
  const edge = Math.min(1, Math.max(0, (HALF - Math.abs(a)) / 34));
  const at = Math.max(-HALF, Math.min(HALF, a));
  return {
    "--a": at.toFixed(2),
    "--c": bend(at).toFixed(2),
    "--k": (0.42 + near * 0.58).toFixed(3),
    "--o": edge.toFixed(3),
  };
}

export type Bead = { id: string; name: string; note?: string; face: ReactNode };

/** A radio group whose options slide along a curved wire. Drag it, click a bead or use the arrow keys. */
export function Wire({
  set,
  label,
  beads,
  value,
  onPick,
}: {
  set: string;
  label: string;
  beads: Bead[];
  value: string;
  onPick: (id: string, from: { x: number; y: number }) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const index = Math.max(
    0,
    beads.findIndex((b) => b.id === value),
  );
  const sim = useRef({ pos: index, vel: 0, goal: index, raf: 0, set, held: false });
  const drag = useRef<{ at: number; pos: number; moved: boolean } | null>(null);

  const paint = useCallback(() => {
    const all = box.current?.querySelectorAll<HTMLElement>("[data-bead]") ?? [];
    all.forEach((el, i) => {
      const v = place(i - sim.current.pos);
      for (const [k, x] of Object.entries(v)) el.style.setProperty(k, x);
    });
  }, []);

  const run = useCallback(() => {
    const m = sim.current;
    if (m.raf) return;
    let last = performance.now();
    const step = (now: number) => {
      let dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      while (dt > 0) {
        const h = Math.min(dt, 1 / 240);
        if (!m.held) {
          m.vel += ((m.goal - m.pos) * 130 - m.vel * 17) * h;
          m.pos += m.vel * h;
        }
        dt -= h;
      }
      const still = !m.held && Math.abs(m.goal - m.pos) + Math.abs(m.vel) < 0.002;
      if (still) m.pos = m.goal;
      paint();
      m.raf = still ? 0 : requestAnimationFrame(step);
    };
    m.raf = requestAnimationFrame(step);
  }, [paint]);

  useEffect(() => {
    const m = sim.current;
    m.goal = index;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (m.set !== set) {
      // a new set of beads is threaded on from the top of the wire
      m.set = set;
      m.pos = index + 5;
      m.vel = 0;
    }
    if (calm) {
      m.pos = index;
      paint();
    } else {
      paint();
      run();
    }
  }, [index, set, paint, run]);

  useEffect(() => {
    const m = sim.current;
    return () => {
      cancelAnimationFrame(m.raf);
      m.raf = 0;
    };
  }, []);

  const choose = (i: number, focus = false) => {
    const bead = beads[i];
    const el = box.current?.querySelectorAll<HTMLElement>("[data-bead]")[i];
    if (!bead || !el) return;
    const r = el.getBoundingClientRect();
    onPick(bead.id, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
    if (focus) el.focus({ preventScroll: true });
  };

  const along = (e: PointerEvent) =>
    matchMedia("(max-width: 860px)").matches ? e.clientX : e.clientY;

  const down = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { at: along(e), pos: sim.current.pos, moved: false };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const by = along(e) - d.at;
    if (!d.moved && Math.abs(by) < 6) return;
    if (!d.moved) {
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const m = sim.current;
    m.held = true;
    m.vel = 0;
    m.pos = Math.max(-0.4, Math.min(beads.length - 0.6, d.pos - by / 72));
    run();
  };
  const up = () => {
    const d = drag.current;
    const m = sim.current;
    m.held = false;
    if (d?.moved) {
      const i = Math.max(0, Math.min(beads.length - 1, Math.round(m.pos)));
      if (i === index) run();
      else choose(i);
      // the click that follows a drag must not pick the bead under the pointer
      window.setTimeout(() => {
        drag.current = null;
      }, 0);
    } else drag.current = null;
  };

  const keys = (e: KeyboardEvent) => {
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    choose((index + by + beads.length) % beads.length, true);
  };

  return (
    <div
      className={s.wire}
      ref={box}
      role="radiogroup"
      aria-label={label}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={keys}
    >
      <Arc />
      {beads.map((b, i) => (
        // biome-ignore lint/a11y/useSemanticElements: roving radio, moved by the wire
        <button
          key={`${set}-${b.id}`}
          type="button"
          role="radio"
          aria-checked={i === index}
          tabIndex={i === index ? 0 : -1}
          data-bead
          className={s.bead}
          style={place(i - index) as CSSProperties}
          onClick={() => {
            if (!drag.current?.moved) choose(i);
          }}
        >
          <span className={s.ball}>{b.face}</span>
          <span className={s.beadName}>
            {b.name}
            {b.note && <small>{b.note}</small>}
          </span>
        </button>
      ))}
    </div>
  );
}

/** The wire itself: upright on wide screens, lying down on phones. */
export function Arc() {
  const end = bend(HALF);
  return (
    <svg className={s.arc} viewBox={`-2 -${HALF} 90 ${HALF * 2}`} aria-hidden="true">
      <path
        d={`M${end.toFixed(1)} ${-HALF} A${RADIUS} ${RADIUS} 0 0 0 ${end.toFixed(1)} ${HALF}`}
      />
    </svg>
  );
}
