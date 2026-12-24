"use client";

import { type ReactNode, useEffect, useRef } from "react";
import s from "./contact-giant.module.css";
import { outline, word } from "./letters";

const count = word.length;
/** The letters start above the page: this share of their width is cut off by its edge. */
const crop = 0.13;
const gap = 0.055;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The word before the script runs: plain, hanging down to the same line. */
const still = word.map((x, i) => {
  const unit = 1440 / count;
  const left = i * unit + 5;
  return outline(x, unit - 10, i < 2 ? 588 : 392, unit, (px, py) => [left + px, py - 27]);
});

/** Something happened over the sheet at `x`: the letter there jumps. */
export const poke = (x: number, force: number) =>
  dispatchEvent(new CustomEvent("contact-poke", { detail: { x, force } }));

/**
 * Seven rubber letters standing on whatever lies below them. They hop, land, get fat when they are
 * pressed and pass the push on to their neighbours. The walls between them are shared, so two
 * letters can never run into each other.
 */
export function Rubber({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = root.current;
    const board = svg.current;
    if (!el || !board) return;
    const paths = [...board.querySelectorAll("path")];
    const sheet = el.querySelector<HTMLElement>("[data-floor=sheet]");
    const info = el.querySelector<HTMLElement>("[data-floor=info]");
    if (!sheet || !info) return;

    const all = word.map(() => ({
      lift: 0,
      up: 0,
      floor: 0,
      fat: 0,
      fatV: 0,
      wide: 1,
      wideV: 0,
      x: 0,
      w: 0,
    }));
    /** How far each wall between two letters bows, and how fast. */
    const walls = Array.from({ length: count + 1 }, () => ({ bow: 0, v: 0 }));
    let W = 0;
    let H = 0;
    /** First letter that stands on the sheet. */
    let split = 2;
    let frame = 0;
    let last = 0;
    let seen = true;
    const hand = { x: -1, y: -1, on: false, held: -1, x0: 0, y0: 0, moved: false };
    let caret = { x: -1, till: 0 };

    const floors = () => {
      const a = sheet.getBoundingClientRect().top;
      const b = info.getBoundingClientRect().top - 14;
      return all.map((_, i) => (i < split ? b : a) - W * 0.007);
    };

    const layout = () => {
      // Letters share the width of the group they stand in.
      const edge = split ? sheet.offsetLeft : 0;
      const groups = split
        ? [
            [0, split, 0, edge],
            [split, count, edge, W],
          ]
        : [[0, count, 0, W]];
      for (const [from, to, x0, x1] of groups) {
        const part = all.slice(from, to);
        const sum = part.reduce((n, x) => n + x.wide, 0);
        let x = x0;
        for (const one of part) {
          one.x = x;
          one.w = ((x1 - x0) * one.wide) / sum;
          x += one.w;
        }
      }
    };

    const draw = () => {
      layout();
      const unit = W / count;
      const air = unit * gap;
      for (const [i, one] of all.entries()) {
        const least = unit * 0.9;
        const top = -unit * crop;
        const foot = one.floor - one.lift;
        const h = Math.max(least, foot - top);
        const y0 = foot - h;
        const a = walls[i].bow;
        const b = walls[i + 1].bow;
        const inner = one.w - air;
        paths[i].setAttribute(
          "d",
          outline(word[i], inner, h, unit, (x, y) => {
            const belly = Math.sin(clamp(y / h, 0, 1) * Math.PI);
            const u = x / inner;
            return [one.x + air / 2 + x + (a * (1 - u) + b * u) * belly, y0 + y];
          }),
        );
      }
    };

    const kick = (x: number, force: number) => {
      for (const one of all) {
        const near = Math.exp(-(((x - one.x - one.w / 2) / (W / count)) ** 2) * 1.6);
        // Fast typing must not juggle a letter off the page.
        if (near > 0.02 && (force >= 1 || one.lift < H * 0.04))
          one.up = Math.max(one.up, H * 1.55 * force * near);
      }
      wake();
    };

    const step = (dt: number, now: number, drop: number[]) => {
      const unit = W / count;
      const pointing = hand.on && hand.held < 0;
      for (const [i, one] of all.entries()) {
        const centre = one.x + one.w / 2;
        // Falling, landing.
        if (hand.held === i) {
          const pull = clamp(hand.y0 - hand.y, 0, one.floor * 0.62) * 0.8;
          one.up = (pull - one.lift) * 26;
          one.lift += one.up * dt;
        } else {
          one.up -= H * 5.8 * dt;
          one.lift += one.up * dt + drop[i] * dt;
          if (one.lift < 0) {
            const hit = -one.up;
            one.lift = 0;
            if (hit > H * 0.16) {
              one.fatV += (hit / H) * 7;
              one.up = hit * 0.3;
            } else one.up = 0;
          }
        }
        // Thin in flight, fat after the landing.
        const air = one.lift > 1 ? -clamp(Math.abs(one.up) / H, 0, 1) * 0.35 : 0;
        one.fatV += ((air - one.fat) * 420 - one.fatV * 13) * dt;
        one.fat += one.fatV * dt;
        // Width: the letter under the hand or the caret takes room from the others.
        let want = 1 + one.fat * 0.8;
        if (pointing) want += 0.62 * Math.exp(-(((hand.x - centre) / unit) ** 2) * 0.9);
        if (hand.held === i) want += 0.35;
        if (now < caret.till) want += 0.45 * Math.exp(-(((caret.x - centre) / unit) ** 2) * 1.6);
        one.wideV += ((Math.max(0.45, want) - one.wide) * 190 - one.wideV * 15) * dt;
        one.wide += one.wideV * dt;
      }
      for (const [j, wall] of walls.entries()) {
        if (!j || j === count || j === split) continue;
        const { fat: l } = all[j - 1];
        const { fat: r } = all[j];
        let to = clamp((l - r) * unit * 0.5, -unit * 0.3, unit * 0.3);
        if (hand.held >= 0) {
          const near = Math.exp(-((j - hand.held - 0.5) ** 2) * 0.5);
          to += clamp(hand.x - hand.x0, -unit, unit) * 0.6 * near;
        }
        // Neighbouring walls drag each other along.
        const side = (walls[j - 1].bow + walls[j + 1].bow) / 2;
        wall.v += ((to - wall.bow) * 260 + (side - wall.bow) * 90 - wall.v * 9) * dt;
        wall.bow = clamp(wall.bow + wall.v * dt, -unit * 0.42, unit * 0.42);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
      last = now;
      const ground = floors();
      // When the floor falls away the letters stay behind for a moment and then drop.
      const drop = all.map((one, i) => Math.max(0, ground[i] - one.floor) / dt);
      const push = all.map((one, i) => Math.max(0, one.floor - ground[i]) / dt);
      for (const [i, one] of all.entries()) {
        if (push[i] > H * 0.4) one.fatV += clamp(push[i] / H, 0, 3) * dt * 9;
        one.floor = ground[i];
      }
      const parts = Math.ceil(dt / 0.004);
      for (let i = 0; i < parts; i++) step(dt / parts, now, drop);
      draw();
      const busy =
        hand.held >= 0 ||
        now < caret.till ||
        sheet.getAnimations().length > 0 ||
        drop.some((v, i) => v + push[i] > 1) ||
        all.some(
          (x) =>
            x.lift > 0.2 ||
            Math.abs(x.up) > 2 ||
            Math.abs(x.fatV) + Math.abs(x.wideV) > 0.004 ||
            Math.abs(x.fat) > 0.002,
        ) ||
        walls.some((x) => Math.abs(x.v) > 1);
      frame = busy && seen ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (frame || !seen || calm()) return;
      last = performance.now() - 16;
      frame = requestAnimationFrame(tick);
    };

    const measure = () => {
      W = el.clientWidth;
      H = board.clientHeight;
      split = sheet.offsetLeft > W * 0.1 ? 2 : 0;
      board.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const down = calm() ? scrollY : 0;
      for (const [i, y] of floors().entries()) all[i].floor = y + down;
      draw();
      wake();
    };
    const size = new ResizeObserver(measure);
    size.observe(el);
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      wake();
    });
    eye.observe(board);

    const at = (e: PointerEvent) => {
      hand.x = e.clientX;
      hand.y = e.clientY;
    };
    const move = (e: PointerEvent) => {
      const dx = e.clientX - hand.x;
      const first = hand.x < 0;
      at(e);
      if (e.pointerType === "mouse") {
        const over = e.target instanceof Node && board.contains(e.target);
        if (over !== hand.on) hand.on = over;
        else if (!over) return;
        // A quick pass brushes the walls along.
        if (over && !first && hand.held < 0)
          for (const [j, wall] of walls.entries()) {
            const x = j < count ? all[j].x : W;
            wall.v += clamp(dx, -60, 60) * 7 * Math.exp(-(((x - hand.x) / (W / count)) ** 2) * 1.4);
          }
      }
      if (Math.hypot(hand.x - hand.x0, hand.y - hand.y0) > 6) hand.moved = true;
      wake();
    };
    const down = (e: PointerEvent) => {
      const i = paths.indexOf(e.target as SVGPathElement);
      if (i < 0 || e.button) return;
      at(e);
      Object.assign(hand, { held: i, x0: e.clientX, y0: e.clientY, moved: false });
      wake();
    };
    const up = () => {
      if (hand.held < 0) return;
      const one = all[hand.held];
      hand.held = -1;
      if (!hand.moved) kick(one.x + one.w / 2, 1);
      wake();
    };
    const out = () => {
      hand.on = false;
      wake();
    };
    const poked = (e: Event) => {
      const { x, force } = (e as CustomEvent<{ x: number; force: number }>).detail;
      if (calm()) return;
      if (x < 0) {
        // The whole row, one after another.
        for (const [i, one] of all.entries())
          setTimeout(() => kick(one.x + one.w / 2, force), i * 70);
        return;
      }
      caret = { x, till: performance.now() + 420 };
      kick(x, force);
    };

    board.addEventListener("pointerdown", down);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    document.documentElement.addEventListener("pointerleave", out);
    addEventListener("scroll", wake, { passive: true });
    addEventListener("contact-poke", poked);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      eye.disconnect();
      board.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      document.documentElement.removeEventListener("pointerleave", out);
      removeEventListener("scroll", wake);
      removeEventListener("contact-poke", poked);
    };
  }, []);

  return (
    <div ref={root} className={s.stage}>
      <svg
        ref={svg}
        className={s.word}
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {still.map((d) => (
          <path key={d} d={d} fillRule="evenodd" />
        ))}
      </svg>
      {children}
    </div>
  );
}
