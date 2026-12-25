"use client";

import { type ReactNode, useEffect, useRef } from "react";
import s from "./kinetic-dough.module.css";
import { readShape } from "./shape";
import { Dough } from "./sim";
import { makeSkin, type Skin } from "./skin";

/** The pin leans a little, like something put down in a hurry (radians). */
const LEAN = 0.2;

/** The table: everything on it, the headline as dough, and a pin to roll over it. */
export function Bench({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pin = useRef<HTMLButtonElement>(null);
  const badge = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const room = stage.current;
    const el = canvas.current;
    const roller = pin.current;
    const sticker = badge.current;
    const title = room?.querySelector("h1");
    if (!room || !el || !roller || !sticker || !title) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sharp = Math.min(2, devicePixelRatio || 1);
    let skin: Skin | null = null;
    let dough = new Dough(10, 10);
    let size = 100;
    let raf = 0;
    let last = 0;
    let seen = true;
    let gone = false;
    let first = true;
    const hand = { over: false, down: false, x: 0, y: 0, sx: 0, sy: 0, since: 0, still: 0 };
    /** Where the pin is and where it wants to be, as steps away from its place in the layout. */
    const bar = {
      x: 0,
      y: 0,
      gx: 0,
      gy: 0,
      roll: 0,
      held: false,
      ox: 0,
      oy: 0,
      home: [0, 0],
      long: 0,
      thick: 0,
    };
    let path: { x: number; y: number }[] = [];
    let spot = [0, 0];

    const step = (now: number) => {
      raf = 0;
      if (!skin || gone) return;
      const dt = Math.min(0.034, (now - (last || now - 16)) / 1000);
      last = now;

      // The pin: follows the hand, or its own way over the words.
      if (path.length && !bar.held) {
        const to = path[0];
        const [dx, dy] = [to.x - bar.gx, to.y - bar.gy];
        const far = Math.hypot(dx, dy);
        const by = size * 3.1 * dt;
        if (far <= by) path.shift();
        const part = far > by ? by / far : 1;
        bar.gx += dx * part;
        bar.gy += dy * part;
      }
      const ease = still ? 1 : 1 - Math.exp(-dt * (bar.held ? 26 : 11));
      const [mx, my] = [(bar.gx - bar.x) * ease, (bar.gy - bar.y) * ease];
      bar.x += mx;
      bar.y += my;
      const moved = Math.hypot(mx, my);
      if (moved > 0.02) {
        const across = mx * Math.cos(LEAN) + my * Math.sin(LEAN);
        bar.roll += across;
        roller.style.transform = `translate(${bar.x}px, ${bar.y}px) rotate(${LEAN}rad)`;
        roller.style.setProperty("--roll", `${bar.roll.toFixed(1)}px`);
        const [cx, cy] = [bar.home[0] + bar.x, bar.home[1] + bar.y];
        const [ux, uy] = [-Math.sin(LEAN) * bar.long, Math.cos(LEAN) * bar.long];
        const stops = Math.max(1, Math.ceil(moved / 14));
        for (let i = 1; i <= stops; i++) {
          const [bx, by] = [cx - mx * (1 - i / stops), cy - my * (1 - i / stops)];
          dough.roll(bx - ux, by - uy, bx + ux, by + uy, bar.thick, mx / stops, my / stops);
        }
      }

      // The hand: a light dent on the way over, a deep one when it leans in, and it can pull.
      const [gx, gy] = [hand.x - hand.sx, hand.y - hand.sy];
      const reach = size * 0.44;
      if (hand.down) {
        const far = Math.hypot(gx, gy);
        const most = reach * 0.56;
        const by = far > 1 ? (most * Math.tanh(far / most)) / far : 0;
        dough.pull(hand.sx + gx * by, hand.sy + gy * by, reach, gx * by, gy * by);
        const deep = Math.min(1, 0.55 + (now - hand.since) / 700);
        dough.press(hand.sx + gx * by, hand.sy + gy * by, size * 0.25, deep);
      } else if (hand.over && now - hand.still < 160) dough.press(hand.x, hand.y, size * 0.15, 0.5);

      let left = 0;
      for (let i = 0; i < 3; i++) left = dough.step(dt / 3);
      if (still) {
        if (!hand.down && moved < 0.02) dough.rest();
        left = 0;
      }
      const [px, py, flat] = dough.at(spot[0], spot[1]);
      sticker.style.transform = `translate(${px.toFixed(2)}px, ${(py + flat * size * 0.02).toFixed(2)}px) rotate(${(-9 + px * 0.25 - py * 0.12).toFixed(2)}deg) scale(${(1 - flat * 0.07).toFixed(3)})`;
      const busy = left > 0.004 || hand.down || moved > 0.02 || path.length > 0;
      if (!busy) dough.rest();
      skin.draw(dough);
      if (!el.dataset.on) {
        el.dataset.on = "";
        title.dataset.dough = "";
      }
      if (busy) wake();
    };
    const wake = () => {
      if (raf || !seen || document.hidden || !skin || gone) return;
      raf = requestAnimationFrame(step);
    };
    const start = () => {
      if (!raf) last = 0;
      wake();
    };

    const measure = () => {
      if (gone) return;
      const shape = readShape(room, title);
      size = shape.size;
      const style = getComputedStyle(room);
      skin ??= makeSkin(el, (name) => {
        const hex = style.getPropertyValue(name).trim().replace("#", "");
        return [0, 2, 4].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
      });
      if (!skin) return;
      const page: [number, number] = [room.clientWidth, room.clientHeight];
      skin.shape(shape, page, sharp);
      dough = new Dough(...page);
      if (first && !still) dough.flatten((x) => 0.9 + 0.5 * (x / page[0]));
      first = false;
      Object.assign(bar, { x: 0, y: 0, gx: 0, gy: 0 });
      path = [];
      roller.style.transform = `rotate(${LEAN}rad)`;
      bar.home = [
        roller.offsetLeft + roller.offsetWidth / 2,
        roller.offsetTop + roller.offsetHeight / 2,
      ];
      bar.long = roller.offsetHeight * 0.33;
      bar.thick = roller.offsetWidth * 0.62;
      sticker.style.transform = "none";
      const a = room.getBoundingClientRect();
      const b = sticker.getBoundingClientRect();
      spot = [b.left - a.left + b.width / 2, b.top - a.top + b.height / 2];
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
      step(performance.now());
    };

    const point = (e: PointerEvent) => {
      const r = room.getBoundingClientRect();
      hand.x = e.clientX - r.left;
      hand.y = e.clientY - r.top;
      hand.still = performance.now();
      hand.over = e.pointerType !== "touch";
      if (bar.held) {
        bar.gx = Math.max(-bar.home[0], Math.min(r.width - bar.home[0], hand.x - bar.ox));
        bar.gy = Math.max(-bar.home[1], Math.min(r.height - bar.home[1], hand.y - bar.oy));
      }
      start();
    };
    const down = (e: PointerEvent) => {
      if (e.button || (e.target as HTMLElement).closest("a, button")) return;
      point(e);
      if (e.pointerType !== "touch") room.setPointerCapture(e.pointerId);
      Object.assign(hand, { down: true, sx: hand.x, sy: hand.y, since: performance.now() });
      start();
    };
    const up = () => {
      hand.down = false;
      bar.held = false;
      delete room.dataset.rolling;
      start();
    };
    const leave = () => {
      hand.over = false;
    };

    const grab = (e: PointerEvent) => {
      if (e.button) return;
      point(e);
      roller.setPointerCapture(e.pointerId);
      path = [];
      Object.assign(bar, {
        held: true,
        gx: bar.x,
        gy: bar.y,
        ox: hand.x - bar.x,
        oy: hand.y - bar.y,
      });
      room.dataset.rolling = "";
    };
    /** Once over the first line and once over the second, then back to its place. */
    const tour = () => {
      const lines = new Map<number, [number, number]>();
      const a = room.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(title);
      for (const r of range.getClientRects()) {
        if (r.width < size * 0.3) continue;
        const y = Math.round(r.top - a.top + r.height / 2);
        const old = lines.get(y) ?? [9999, 0];
        lines.set(y, [Math.min(old[0], r.left - a.left), Math.max(old[1], r.right - a.left)]);
      }
      let back = true;
      for (const [y, [from, to]] of [...lines].sort((p, q) => p[0] - q[0])) {
        const inset = size * 0.1;
        const ends = back ? [to - inset, from + inset] : [from + inset, to - inset];
        for (const x of ends) path.push({ x: x - bar.home[0], y: y - bar.home[1] });
        back = !back;
      }
      path.push({ x: 0, y: 0 });
      start();
    };
    let dragged = false;
    const click = () => {
      if (dragged || path.length) return;
      tour();
    };
    const track = (e: PointerEvent) => {
      if (e.type === "pointerdown") dragged = false;
      else if (bar.held && Math.hypot(bar.gx - bar.x, bar.gy - bar.y) > 3) dragged = true;
    };
    const keys = (e: KeyboardEvent) => {
      const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
        e.key
      ];
      if (!way) return;
      e.preventDefault();
      path = [];
      const by = size * 0.22;
      bar.gx = Math.max(
        -bar.home[0],
        Math.min(room.clientWidth - bar.home[0], bar.gx + way[0] * by),
      );
      bar.gy = Math.max(
        -bar.home[1],
        Math.min(room.clientHeight - bar.home[1], bar.gy + way[1] * by),
      );
      start();
    };

    room.addEventListener("pointermove", point);
    room.addEventListener("pointerdown", down);
    room.addEventListener("pointerup", up);
    room.addEventListener("pointercancel", up);
    room.addEventListener("pointerleave", leave);
    roller.addEventListener("pointerdown", grab);
    roller.addEventListener("pointerdown", track);
    roller.addEventListener("pointermove", track);
    roller.addEventListener("click", click);
    roller.addEventListener("keydown", keys);
    let wait = 0;
    const fit = new ResizeObserver(() => {
      clearTimeout(wait);
      if (first) document.fonts.ready.then(measure);
      else wait = window.setTimeout(measure, 90);
    });
    fit.observe(room);
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) start();
    });
    eye.observe(room);
    document.addEventListener("visibilitychange", start);
    return () => {
      gone = true;
      clearTimeout(wait);
      cancelAnimationFrame(raf);
      room.removeEventListener("pointermove", point);
      room.removeEventListener("pointerdown", down);
      room.removeEventListener("pointerup", up);
      room.removeEventListener("pointercancel", up);
      room.removeEventListener("pointerleave", leave);
      roller.removeEventListener("pointerdown", grab);
      roller.removeEventListener("pointerdown", track);
      roller.removeEventListener("pointermove", track);
      roller.removeEventListener("click", click);
      roller.removeEventListener("keydown", keys);
      fit.disconnect();
      eye.disconnect();
      document.removeEventListener("visibilitychange", start);
    };
  }, []);

  return (
    <div className={s.stage} ref={stage}>
      <canvas ref={canvas} />
      {children}
      <svg className={s.badge} ref={badge} viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="58" />
        <path d="M27 77c-5-4-7-10-6-17 2-16 18-28 39-28s37 12 39 28c1 7-1 13-6 17-3 3-7 4-11 4H38c-4 0-8-1-11-4Z" />
        <path d="M43 40c5 4 8 9 8 16M61 36c5 5 8 11 8 18M79 41c3 4 5 8 5 13" />
        <path d="M46 66v3M74 66v3M54 71c3 4 9 4 12 0" />
      </svg>
      <button
        type="button"
        className={s.pin}
        ref={pin}
        aria-label="Rolling pin. Drag it, use the arrow keys, or press it to roll over the headline."
      >
        <span className={s.knob} />
        <span className={s.barrel} />
        <span className={s.knob} />
      </button>
    </div>
  );
}
