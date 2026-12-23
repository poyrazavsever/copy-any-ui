"use client";

import { type RefObject, useEffect, useRef } from "react";
import s from "./coffee.module.css";

/** Resting places as parts of the hero: x, y, size in px, sprite, out of focus. */
type Seat = [number, number, number, number, boolean?];
const wide: Seat[] = [
  [0.945, 0.47, 62, 1, true],
  [0.865, 0.535, 40, 0],
  [0.7, 0.6, 46, 2],
  [0.76, 0.665, 34, 4],
  [0.815, 0.625, 52, 3],
  [0.9, 0.68, 42, 0],
  [0.735, 0.78, 50, 5],
  [0.845, 0.79, 38, 2],
  [0.67, 0.72, 34, 1],
  [0.69, 0.89, 44, 0],
  [0.79, 0.9, 58, 4, true],
  [0.955, 0.79, 34, 5],
  [0.64, 0.82, 28, 3],
  [0.345, 0.6, 54, 1, true],
  [0.375, 0.9, 42, 2],
  [0.31, 0.72, 30, 5],
  [0.415, 0.52, 38, 0],
  [0.625, 0.5, 44, 1],
  [0.565, 0.4, 40, 3],
  [0.45, 0.4, 32, 2],
  [0.335, 0.14, 34, 4],
  [0.045, 0.25, 48, 0, true],
  [0.965, 0.24, 38, 2],
  [0.51, 0.36, 30, 5],
];
const narrow: Seat[] = [
  [0.1, 0.62, 40, 1, true],
  [0.9, 0.57, 38, 0],
  [0.84, 0.68, 30, 2],
  [0.95, 0.66, 34, 4, true],
  [0.2, 0.68, 28, 3],
  [0.76, 0.71, 32, 5],
  [0.07, 0.52, 26, 0],
  [0.3, 0.5, 26, 2],
  [0.68, 0.5, 30, 1],
  [0.09, 0.27, 30, 4],
  [0.5, 0.47, 24, 5],
  [0.93, 0.44, 26, 3],
];

type Bean = {
  seat: Seat;
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  k: number;
  mode: "free" | "wait" | "in" | "gone";
  at: number;
};

/** Photographed beans with a little weight: the pointer knocks them about, an order calls them in. */
export function Beans({ pours, cup }: { pours: number; cup: RefObject<HTMLImageElement | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const order = useRef<() => void>(() => {});

  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    const host = el?.parentElement;
    if (!el || !g || !host) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let raf = 0;
    let last = 0;
    let seen = true;
    let beans: Bean[] = [];
    let kind = "";
    let sharp: HTMLCanvasElement[] = [];
    let soft: HTMLCanvasElement[] = [];
    const ptr = { x: -999, y: -999, vx: 0, vy: 0, t: 0 };

    const sheet = new Image();
    sheet.src = "/blocks/coffee/beans.webp";
    sheet.onload = () => {
      const cut = (i: number, blur: number) => {
        const c = document.createElement("canvas");
        c.width = c.height = 200;
        const q = c.getContext("2d");
        if (q) {
          q.filter = blur ? `blur(${blur}px)` : "none";
          q.drawImage(sheet, i * 180, 0, 180, 180, 10, 10, 180, 180);
        }
        return c;
      };
      sharp = [0, 1, 2, 3, 4, 5].map((i) => cut(i, 0));
      soft = [0, 1, 2, 3, 4, 5].map((i) => cut(i, 9));
      if (still) draw();
      else wake();
    };

    const size = () => {
      W = host.offsetWidth;
      H = host.offsetHeight;
      dpr = Math.min(devicePixelRatio || 1, 2);
      el.width = Math.round(W * dpr);
      el.height = Math.round(H * dpr);
      const next = W < 760 ? "narrow" : "wide";
      if (next !== kind) {
        kind = next;
        beans = (kind === "wide" ? wide : narrow).map((seat, i) => ({
          seat,
          x: seat[0] * W,
          y: still ? seat[1] * H : seat[1] * H - H * (0.7 + (i % 5) * 0.12),
          vx: 0,
          vy: 0,
          a: i * 1.7,
          va: ((i % 3) - 1) * 2,
          k: 1,
          mode: "free",
          at: 0,
        }));
      } else if (still) for (const b of beans) [b.x, b.y] = [b.seat[0] * W, b.seat[1] * H];
      draw();
    };

    const draw = () => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      if (!sharp.length) return;
      for (const b of beans) {
        if (b.mode === "gone") continue;
        const d = b.seat[2] * 1.12 * (W > 760 ? W / 1440 : 1) * b.k;
        g.save();
        g.globalAlpha = Math.min(1, b.k * 1.6);
        g.translate(b.x, b.y);
        g.rotate(b.a);
        g.drawImage((b.seat[4] ? soft : sharp)[b.seat[3]], -d / 2, -d / 2, d, d);
        g.restore();
      }
    };

    const mouth = () => {
      const c = cup.current;
      if (!c) return { x: W / 2, y: H / 2, r: 60 };
      const a = c.getBoundingClientRect();
      const b = host.getBoundingClientRect();
      return {
        x: a.left - b.left + a.width / 2,
        y: a.top - b.top + a.height * 0.1,
        r: a.width * 0.3,
      };
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      const m = mouth();
      const near = W < 760 ? 80 : 140;
      if (now - ptr.t > 60) ptr.vx = ptr.vy = 0;
      for (const [i, b] of beans.entries()) {
        if (b.mode === "gone") {
          if (now > b.at) {
            b.mode = "free";
            b.k = 1;
            b.x = b.seat[0] * W + ((i % 7) - 3) * 18;
            b.y = -60 - (i % 4) * 50;
            b.vx = 0;
            b.vy = 260;
            b.va = ((i % 5) - 2) * 2;
          }
          continue;
        }
        if (b.mode === "wait" && now > b.at) b.mode = "in";
        if (b.mode === "in") {
          // Up and over the rim first, then straight down into the drink.
          const over = Math.abs(b.x - m.x) < m.r;
          const ty = over ? m.y + 30 : m.y - 130;
          b.vx += ((m.x + ((i % 5) - 2) * m.r * 0.25 - b.x) * 34 - b.vx * 7) * dt;
          b.vy += ((ty - b.y) * 40 - b.vy * 6) * dt + (over ? 1500 * dt : 0);
          b.va += 6 * dt;
          if (over && b.y > m.y - 8) {
            b.mode = "gone";
            b.at = now + 1500 + (i % 9) * 110;
            cup.current?.dispatchEvent(new CustomEvent("plop"));
          }
        } else {
          const bob = Math.sin(now / 1400 + i * 2.1) * 7;
          b.vx += ((b.seat[0] * W - b.x) * 11 - b.vx * 2.6) * dt;
          b.vy += ((b.seat[1] * H + bob - b.y) * 11 - b.vy * 2.6) * dt;
          const dx = b.x - ptr.x;
          const dy = b.y - ptr.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < near) {
            const f = (1 - d / near) ** 1.5;
            b.vx += (dx / d) * f * 5200 * dt + ptr.vx * f * 9 * dt;
            b.vy += (dy / d) * f * 5200 * dt + ptr.vy * f * 9 * dt;
            b.va += ((dx * ptr.vy - dy * ptr.vx) / 9000) * f * dt * 9;
          }
          b.va += (Math.sin(now / 2600 + i) * 0.25 - b.va) * 1.4 * dt;
        }
        for (let j = i + 1; j < beans.length; j++) {
          const c = beans[j];
          if (b.mode !== "free" || c.mode !== "free") continue;
          const dx = c.x - b.x;
          const dy = c.y - b.y;
          const r = (b.seat[2] + c.seat[2]) * 0.42;
          const d = Math.hypot(dx, dy) || 1;
          if (d < r) {
            const f = ((r - d) / d) * 14;
            b.vx -= dx * f * dt * 20;
            b.vy -= dy * f * dt * 20;
            c.vx += dx * f * dt * 20;
            c.vy += dy * f * dt * 20;
          }
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.a += b.va * dt;
      }
      draw();
      raf = seen && !document.hidden ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (raf || still || !sharp.length) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const move = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const now = performance.now();
      const dt = Math.max(8, now - ptr.t) / 1000;
      if (ptr.x > -900) {
        ptr.vx = Math.max(-2500, Math.min(2500, (x - ptr.x) / dt));
        ptr.vy = Math.max(-2500, Math.min(2500, (y - ptr.y) / dt));
      }
      ptr.x = x;
      ptr.y = y;
      ptr.t = now;
    };
    const leave = () => {
      ptr.x = ptr.y = -999;
    };

    order.current = () => {
      if (still) return;
      const now = performance.now();
      const m = mouth();
      const queue = beans
        .filter((b) => b.mode === "free")
        .sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y));
      for (const [i, b] of queue.entries()) {
        b.mode = "wait";
        b.at = now + i * 45;
      }
      wake();
    };

    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) wake();
    });
    io.observe(host);
    const ro = new ResizeObserver(size);
    ro.observe(host);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", wake);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [cup]);

  useEffect(() => {
    if (pours) order.current();
  }, [pours]);

  // biome-ignore lint/a11y/noAriaHiddenOnFocusable: a canvas without tabindex takes no focus
  return <canvas ref={canvas} className={s.beans} aria-hidden="true" />;
}
