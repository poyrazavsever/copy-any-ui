import { type RefObject, useEffect, useRef } from "react";
import { type Shape, SIZE } from "./rules";

type Spot = [number, number];
type Carry = {
  slot: number;
  shape: Shape;
  el: HTMLElement;
  /** Middle of the well the piece came from. */
  home: { x: number; y: number };
  /** Where the hand holds it, from the middle of the piece at full size. */
  grip: { x: number; y: number };
  aim: { x: number; y: number };
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  lean: number;
  drop: { spot: Spot; since: number } | null;
};

/**
 * Moves one piece at a time. It follows on a spring, so it has weight: it lags, leans into the way
 * it goes, and its far blocks trail behind. Everything is written straight to the style.
 */
export function useCarry(
  board: RefObject<HTMLElement | null>,
  onOver: (spot: Spot | null) => void,
  onLand: (slot: number, spot: Spot) => void,
) {
  const now = useRef<Carry>(null);
  const frame = useRef(0);
  const calls = useRef({ onOver, onLand });
  calls.current = { onOver, onLand };

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const grid = () => {
    const b = board.current?.getBoundingClientRect() ?? new DOMRect(0, 0, 8, 8);
    return { x: b.left, y: b.top, cell: b.width / SIZE };
  };
  const middle = (shape: Shape, [r, c]: Spot) => {
    const g = grid();
    return { x: g.x + (c + shape.w / 2) * g.cell, y: g.y + (r + shape.h / 2) * g.cell };
  };
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  const tick = () => {
    const c = now.current;
    if (!c) return;
    const { cell } = grid();
    const to = c.drop ? middle(c.shape, c.drop.spot) : c.aim;
    const still = calm();
    // Two steps a frame keep the stiff spring steady. More blocks, more to pull.
    const stiff = c.drop ? 1500 : 560 - c.shape.cells.length * 34;
    const damp = c.drop ? 70 : 2 * Math.sqrt(stiff) * 0.82;
    for (let i = 0; i < 2; i++) {
      const dt = 1 / 120;
      c.vx += ((to.x - c.x) * stiff - c.vx * damp) * dt;
      c.vy += ((to.y - c.y) * stiff - c.vy * damp) * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.size += (1 - c.size) * 0.13;
      const lean = c.drop ? 0 : Math.max(-11, Math.min(11, c.vx * 0.011));
      c.lean += (lean - c.lean) * 0.09;
    }
    if (still) Object.assign(c, { ...to, vx: 0, vy: 0, size: 1, lean: 0 });
    const trail = (v: number) => (Math.max(-1, Math.min(1, v / 2600)) * cell * -0.16).toFixed(2);
    c.el.style.transform = `translate(${(c.x - c.home.x).toFixed(2)}px, ${(c.y - c.home.y).toFixed(2)}px) rotate(${c.lean.toFixed(2)}deg) scale(${c.size.toFixed(4)})`;
    c.el.style.setProperty("--tx", `${trail(c.vx)}px`);
    c.el.style.setProperty("--ty", `${trail(c.vy)}px`);
    c.el.style.setProperty("--lift", c.drop ? "0.2" : "1");
    if (c.drop) {
      const near = Math.hypot(to.x - c.x, to.y - c.y) < 1.2;
      if (still || near || performance.now() - c.drop.since > 220) {
        const { slot, drop } = c;
        now.current = null;
        frame.current = 0;
        calls.current.onLand(slot, drop.spot);
        return;
      }
    }
    frame.current = requestAnimationFrame(tick);
  };

  /** The place on the board the piece is over, or null when it is held somewhere else. */
  const over = (c: Carry): Spot | null => {
    const g = grid();
    const r = (c.aim.y - g.y) / g.cell - c.shape.h / 2;
    const k = (c.aim.x - g.x) / g.cell - c.shape.w / 2;
    if (r < -0.8 || k < -0.8 || r > SIZE - c.shape.h + 0.8 || k > SIZE - c.shape.w + 0.8)
      return null;
    const clamp = (v: number, m: number) => Math.min(m, Math.max(0, Math.round(v)));
    return [clamp(r, SIZE - c.shape.h), clamp(k, SIZE - c.shape.w)];
  };

  return {
    lift(slot: number, shape: Shape, el: HTMLElement, hand?: { x: number; y: number }) {
      const well = (el.parentElement as HTMLElement).getBoundingClientRect();
      const home = { x: well.left + well.width / 2, y: well.top + well.height / 2 };
      // It may still be on its way back: start from where it is seen.
      const seen = el.getBoundingClientRect();
      const x = seen.left + seen.width / 2;
      const y = seen.top + seen.height / 2;
      const size = seen.width / (shape.w * grid().cell);
      const grip = hand ? { x: (hand.x - x) / size, y: (hand.y - y) / size } : { x: 0, y: 0 };
      // Blocks far from the hand trail the most.
      const { cell } = grid();
      [...el.children].forEach((b, i) => {
        const at = shape.cells[i];
        if (!at) return;
        const far = Math.hypot(
          (at[1] + 0.5 - shape.w / 2) * cell - grip.x,
          (at[0] + 0.5 - shape.h / 2) * cell - grip.y,
        );
        (b as HTMLElement).style.setProperty("--far", (far / cell / 2).toFixed(2));
      });
      cancelAnimationFrame(frame.current);
      now.current = {
        slot,
        shape,
        el,
        home,
        grip,
        aim: { x, y },
        x,
        y,
        vx: 0,
        vy: 0,
        size,
        lean: 0,
        drop: null,
      };
      frame.current = requestAnimationFrame(tick);
    },
    /** Follow the hand; a finger holds it from below so the piece stays in view. */
    follow(hand: { x: number; y: number }, touch: boolean) {
      const c = now.current;
      if (!c || c.drop) return;
      const lift = touch ? grid().cell * 1.6 : 8;
      c.aim = { x: hand.x - c.grip.x, y: hand.y - c.grip.y - lift };
      calls.current.onOver(over(c));
    },
    /** Hover over a place on the board, for the keyboard. */
    hover(spot: Spot) {
      const c = now.current;
      if (!c || c.drop) return;
      const m = middle(c.shape, spot);
      c.aim = { x: m.x, y: m.y - grid().cell * 0.22 };
      calls.current.onOver(spot);
    },
    centre() {
      if (now.current) now.current.grip = { x: 0, y: 0 };
    },
    drop(spot: Spot) {
      if (now.current) now.current.drop = { spot, since: performance.now() };
    },
    /** Let go: the style sheet springs it back into its well. */
    back() {
      const c = now.current;
      if (!c) return;
      cancelAnimationFrame(frame.current);
      now.current = null;
      c.el.style.transform = "";
      for (const v of ["--tx", "--ty", "--lift"]) c.el.style.removeProperty(v);
    },
    busy: () => !!now.current?.drop,
  };
}
