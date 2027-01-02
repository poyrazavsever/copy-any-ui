import { type RefObject, useCallback, useEffect, useRef } from "react";

type Spot = { x: number; y: number; size: number };
type Move =
  | { kind: "spring"; stiff: number; since: number }
  | {
      kind: "hop";
      from: Spot;
      to: () => Spot | null;
      since: number;
      time: number;
      lift: number;
      done: (landed: boolean) => void;
    };

/** The circle is drawn at this size and scaled from there. */
const BASE = 100;

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * One circle for all four pictures. `settle` springs it to the element that
 * carries data-dock in the open picture, `hop` throws it in an arc. Both start
 * from wherever the circle is, so a new move can begin at any moment.
 */
export function useCaller(
  panel: RefObject<HTMLDivElement | null>,
  ball: RefObject<HTMLSpanElement | null>,
) {
  const at = useRef<(Spot & { vx: number; vy: number; vs: number }) | null>(null);
  const squash = useRef({ v: 0, q: 0 });
  const move = useRef<Move | null>(null);
  const frame = useRef(0);

  const spotOf = useCallback(
    (el: Element | null | undefined): Spot | null => {
      const box = panel.current?.getBoundingClientRect();
      if (!box || !el) return null;
      const r = el.getBoundingClientRect();
      return {
        x: r.left - box.left + r.width / 2,
        y: r.top - box.top + r.height / 2,
        size: r.width,
      };
    },
    [panel],
  );

  const dock = useCallback(
    () => spotOf(panel.current?.querySelector("[data-open] [data-dock]")),
    [panel, spotOf],
  );

  const draw = useCallback(() => {
    const p = at.current;
    if (!p || !ball.current) return;
    const k = p.size / BASE;
    const q = squash.current.q;
    ball.current.style.transform = `translate(${p.x - BASE / 2}px, ${
      p.y - BASE / 2 + q * p.size * 0.5
    }px) scale(${k * (1 + q * 0.6)}, ${k * (1 - q)})`;
  }, [ball]);

  const stop = useCallback(() => {
    const m = move.current;
    move.current = null;
    if (m?.kind === "hop") m.done(false);
  }, []);

  const run = useCallback(() => {
    cancelAnimationFrame(frame.current);
    let last = performance.now();
    const tick = (now: number) => {
      const p = at.current;
      const m = move.current;
      if (!p) return;
      const dt = Math.min(0.034, Math.max(0.001, (now - last) / 1000));
      last = now;
      let busy = false;

      if (m?.kind === "hop") {
        const to = m.to();
        const t = Math.min(1, Math.max(0, (now - m.since) / m.time));
        if (to) {
          p.x = m.from.x + (to.x - m.from.x) * t;
          p.size = m.from.size + (to.size - m.from.size) * t;
          p.y = m.from.y + (to.y - m.from.y) * t - m.lift * 4 * t * (1 - t);
        }
        p.vx = p.vy = p.vs = 0;
        busy = true;
        if (t === 1) {
          move.current = null;
          squash.current.v = 3.4;
          m.done(true);
        }
      } else if (m) {
        const to = dock();
        if (to) {
          const damp = 2 * Math.sqrt(m.stiff) * 0.78;
          const steps = 4;
          for (let i = 0; i < steps; i++) {
            const h = dt / steps;
            p.vx += ((to.x - p.x) * m.stiff - p.vx * damp) * h;
            p.vy += ((to.y - p.y) * m.stiff - p.vy * damp) * h;
            p.vs += ((to.size - p.size) * m.stiff - p.vs * damp) * h;
            p.x += p.vx * h;
            p.y += p.vy * h;
            p.size += p.vs * h;
          }
          const far = Math.abs(to.x - p.x) + Math.abs(to.y - p.y) + Math.abs(p.vy) * 0.05;
          busy = far > 0.3 || now - m.since < 650;
          if (!busy) {
            Object.assign(p, to, { vx: 0, vy: 0, vs: 0 });
            move.current = null;
          }
        }
      }

      const z = squash.current;
      z.v += (-z.q * 620 - z.v * 26) * dt;
      z.q = Math.min(0.2, Math.max(-0.12, z.q + z.v * dt));
      if (Math.abs(z.q) + Math.abs(z.v) * 0.02 > 0.002) busy = true;
      else z.q = z.v = 0;

      draw();
      if (busy) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [dock, draw]);

  /** Put the circle on its place at once. */
  const snap = useCallback(() => {
    const to = dock();
    if (!to) return;
    stop();
    at.current = { ...to, vx: 0, vy: 0, vs: 0 };
    draw();
  }, [dock, draw, stop]);

  const settle = useCallback(
    (stiff = 120) => {
      if (!at.current || still()) return snap();
      stop();
      move.current = { kind: "spring", stiff, since: performance.now() };
      run();
    },
    [run, snap, stop],
  );

  const hop = useCallback(
    (to: () => Spot | null, time: number, lift: number) =>
      new Promise<boolean>((done) => {
        if (!at.current) return done(false);
        stop();
        const { x, y, size } = at.current;
        move.current = {
          kind: "hop",
          from: { x, y, size },
          to,
          since: performance.now(),
          time,
          lift,
          done,
        };
        run();
      }),
    [run, stop],
  );

  useEffect(() => {
    if (!panel.current) return;
    const watch = new ResizeObserver(() => {
      if (move.current?.kind !== "hop") snap();
    });
    watch.observe(panel.current);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [panel, snap]);

  return { settle, snap, hop, stop, still };
}
