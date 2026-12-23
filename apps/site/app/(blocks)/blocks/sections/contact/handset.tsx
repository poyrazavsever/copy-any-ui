"use client";

import { type RefObject, useEffect, useImperativeHandle, useRef } from "react";
import s from "./contact.module.css";

type Point = { x: number; y: number; px: number; py: number; vx: number; vy: number; w: number };
export type HandsetApi = { ring: () => void };

const LINKS = 9;
const GRAVITY = 3000;
const STEP = 1 / 600;
/** Where the cord meets the photo, as a share of its box, and how far that sits off plumb. */
const PLUG = { x: 0.645, y: 0.006 };
const PLUMB = 0.051;

/**
 * A handset hanging on a springy cord. The cord is a chain of light points (XPBD), the handset two
 * heavy ones a fixed distance apart; the coil is drawn along the chain, back halves first.
 */
export function Handset({ api }: { api: RefObject<HandsetApi | null> }) {
  const box = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const back = useRef<SVGPathElement>(null);
  const front = useRef<SVGPathElement>(null);
  const shine = useRef<SVGPathElement>(null);
  const ringAt = useRef(-1e9);
  const wake = useRef<() => void>(() => {});

  useImperativeHandle(api, () => ({
    ring() {
      ringAt.current = performance.now();
      wake.current();
    },
  }));

  useEffect(() => {
    const el = box.current;
    const set = body.current;
    if (!el || !set) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    let points: Point[] = [];
    let tall = 0;
    let wide = 0;
    let link = 0;
    let soft = 0;
    let drop = 0;
    let turns = 0;
    let raf = 0;
    let last = 0;
    let calm = 0;
    let visible = false;
    let hold: { u: number; x: number; y: number } | null = null;

    const lay = (fromAbove: boolean) => {
      const h = el.clientHeight;
      const cx = el.clientWidth / 2;
      tall = set.offsetHeight;
      wide = set.offsetWidth;
      drop = (h - tall) * 0.62; // where the plug hangs at rest
      turns = Math.round(5 + drop / 20);
      const total = drop + 16;
      const stretch = total * 0.24;
      link = (total - stretch) / LINKS;
      soft = stretch / LINKS / (2 * GRAVITY);
      points = [];
      const at = (x: number, y: number, w: number) =>
        points.push({ x, y, px: x, py: y, vx: 0, vy: 0, w });
      const lift = fromAbove ? tall * 0.85 : 0;
      for (let i = 0; i < LINKS; i++)
        at(
          cx + (fromAbove ? i * 3 : 0),
          -16 + (total * i) / LINKS - lift * (i / LINKS),
          i ? 22 : 0,
        );
      at(cx + (fromAbove ? 34 : 0), drop - lift, 1);
      at(cx + (fromAbove ? 120 : 0), drop - lift + tall * 0.97, 1);
    };

    const pull = (a: Point, b: Point, rest: number, give: number) => {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 0.001;
      const k = (d - rest) / (a.w + b.w + give / (STEP * STEP)) / d;
      a.x += dx * k * a.w;
      a.y += dy * k * a.w;
      b.x -= dx * k * b.w;
      b.y -= dy * k * b.w;
    };

    const step = (buzz: number) => {
      const top = points[LINKS] as Point;
      const end = points[LINKS + 1] as Point;
      for (const p of points) {
        p.px = p.x;
        p.py = p.y;
        if (!p.w) continue;
        const drag = 1 - STEP * (p.w > 1 ? 5 : hold ? 6 : 1.1);
        p.vx *= drag;
        p.vy = p.vy * drag + GRAVITY * STEP;
        p.x += p.vx * STEP;
        p.y += p.vy * STEP;
      }
      end.x += buzz * 0.5;
      top.x -= buzz * 0.32;
      if (hold) {
        const u = hold.u;
        const s2 = (1 - u) ** 2 + u ** 2;
        const ex = (hold.x - (top.x * (1 - u) + end.x * u)) * (0.07 / s2);
        const ey = (hold.y - (top.y * (1 - u) + end.y * u)) * (0.07 / s2);
        top.x += ex * (1 - u);
        top.y += ey * (1 - u);
        end.x += ex * u;
        end.y += ey * u;
      }
      for (let i = 0; i < LINKS; i++) pull(points[i] as Point, points[i + 1] as Point, link, soft);
      pull(top, end, tall * 0.97, 0);
      for (const p of points) {
        p.vx = (p.x - p.px) / STEP;
        p.vy = (p.y - p.py) / STEP;
      }
    };

    /** Catmull-Rom point and direction on the chain, t from 0 to LINKS. */
    const along = (t: number) => {
      const i = Math.min(LINKS - 1, Math.floor(t));
      const f = t - i;
      const b = points[i] as Point;
      const c = points[i + 1] as Point;
      const a = points[i - 1] ?? b;
      const d = (i + 2 <= LINKS ? points[i + 2] : c) as Point;
      const at = (p: number, q: number, r: number, v: number) => [
        q + 0.5 * f * (r - p + f * (2 * p - 5 * q + 4 * r - v + f * (3 * (q - r) + v - p))),
        0.5 * (r - p + 2 * f * (2 * p - 5 * q + 4 * r - v) + 3 * f * f * (3 * (q - r) + v - p)),
      ];
      const [x, dx] = at(a.x, b.x, c.x, d.x) as [number, number];
      const [y, dy] = at(a.y, b.y, c.y, d.y) as [number, number];
      const n = Math.hypot(dx, dy) || 1;
      return { x, y, dx: dx / n, dy: dy / n };
    };

    const draw = () => {
      const top = points[LINKS] as Point;
      const end = points[LINKS + 1] as Point;
      const angle = Math.atan2(top.x - end.x, end.y - top.y) - PLUMB;
      set.style.transform = `translate3d(${top.x - wide * PLUG.x}px, ${top.y - tall * PLUG.y}px, 0) rotate(${angle}rad)`;

      let length = 0;
      for (let i = 0; i < LINKS; i++) {
        const a = points[i] as Point;
        const b = points[i + 1] as Point;
        length += Math.hypot(b.x - a.x, b.y - a.y);
      }
      // A stretched coil gets thinner, a slack one a little fatter.
      const radius = tall * 0.031 * Math.min(1.12, Math.max(0.5, (drop / length) ** 0.55));
      const coil = (turn: number) => {
        const q = turn / turns;
        const p = along(q * LINKS);
        const ends = Math.min(1, Math.min(q * 9, (1 - q) * 7));
        const r = radius * ends * ends * (3 - 2 * ends);
        const phase = turn * Math.PI * 2;
        const across = Math.cos(phase) * r;
        const lean = Math.sin(phase) * r * 0.36;
        return `${(p.x - p.dy * across + p.dx * lean).toFixed(1)} ${(p.y + p.dx * across + p.dy * lean).toFixed(1)}`;
      };
      let behind = "";
      let ahead = "";
      let light = "";
      for (let n = 0; n < turns; n++) {
        for (let k = 0; k <= 9; k++) {
          ahead += `${k ? "L" : "M"}${coil(n + k / 18)}`;
          behind += `${k ? "L" : "M"}${coil(n + 0.5 + k / 18)}`;
        }
        light += `M${coil(n + 0.2)}L${coil(n + 0.26)}L${coil(n + 0.32)}`;
      }
      back.current?.setAttribute("d", behind);
      front.current?.setAttribute("d", ahead);
      shine.current?.setAttribute("d", light);
    };

    let debt = 0;
    const tick = (now: number) => {
      debt += Math.min(0.034, (now - last) / 1000);
      last = now;
      const t = (now - ringAt.current) / 1000;
      const ringing = t < 0.62 || (t > 0.92 && t < 1.54);
      while (debt >= STEP) {
        debt -= STEP;
        step(ringing ? Math.sin((now / 1000 - debt) * Math.PI * 2 * 17) * (tall / 440) : 0);
      }
      draw();
      let speed = 0;
      for (const p of points) speed = Math.max(speed, Math.abs(p.vx) + Math.abs(p.vy));
      calm = speed < 3 && !hold && t > 1.6 ? calm + 1 : 0;
      raf = calm > 30 || !visible ? 0 : requestAnimationFrame(tick);
    };
    wake.current = () => {
      if (raf || !visible || query.matches) return;
      calm = 0;
      debt = 0;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    let entered = false;
    const watch = new IntersectionObserver(
      ([e]) => {
        visible = Boolean(e?.isIntersecting);
        if (visible && !entered) {
          entered = true;
          lay(!query.matches);
          draw();
          el.dataset.ready = "true";
        }
        wake.current();
      },
      { threshold: 0.2 },
    );
    watch.observe(el);

    let size = `${el.clientWidth}x${el.clientHeight}`;
    const resize = new ResizeObserver(() => {
      const next = `${el.clientWidth}x${el.clientHeight}`;
      if (next === size || !entered) return;
      size = next;
      lay(false);
      draw();
    });
    resize.observe(el);

    const local = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      let x = e.clientX - r.left;
      let y = e.clientY - r.top;
      // The cord only gives so much.
      const a = points[0] as Point;
      const reach = Math.hypot(x - a.x, y - a.y);
      const max = drop + tall * ((hold?.u ?? 0.5) + 0.34);
      if (reach > max) {
        const k = (max + (reach - max) * 0.12) / reach;
        x = a.x + (x - a.x) * k;
        y = a.y + (y - a.y) * k;
      }
      return { x, y };
    };
    const down = (e: PointerEvent) => {
      if (query.matches || !points.length) return;
      const top = points[LINKS] as Point;
      const end = points[LINKS + 1] as Point;
      const r = el.getBoundingClientRect();
      const dx = end.x - top.x;
      const dy = end.y - top.y;
      const u =
        ((e.clientX - r.left - top.x) * dx + (e.clientY - r.top - top.y) * dy) /
        (dx * dx + dy * dy);
      hold = { u: Math.min(1, Math.max(0, u)), x: 0, y: 0 };
      Object.assign(hold, local(e));
      set.setPointerCapture(e.pointerId);
      set.dataset.held = "true";
      wake.current();
    };
    const move = (e: PointerEvent) => {
      if (hold) Object.assign(hold, local(e));
    };
    const up = () => {
      hold = null;
      delete set.dataset.held;
    };
    set.addEventListener("pointerdown", down);
    set.addEventListener("pointermove", move);
    set.addEventListener("pointerup", up);
    set.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      resize.disconnect();
      set.removeEventListener("pointerdown", down);
      set.removeEventListener("pointermove", move);
      set.removeEventListener("pointerup", up);
      set.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div className={s.hang} ref={box} aria-hidden="true">
      <svg className={s.cord} aria-hidden="true">
        <path ref={back} className={s.cordBack} />
        <path ref={front} className={s.cordFront} />
        <path ref={shine} className={s.cordShine} />
      </svg>
      {/* Photo: Jason Leung on Unsplash (photo-1772374999216-5d85f79dba25), handset cut out. */}
      <div className={s.handset} ref={body}>
        {/* biome-ignore lint/performance/noImgElement: static cut-out moved by the simulation */}
        <img className={s.cast} src="/sections/contact/handset.webp" alt="" draggable={false} />
        {/* biome-ignore lint/performance/noImgElement: static cut-out moved by the simulation */}
        <img src="/sections/contact/handset.webp" alt="" draggable={false} />
      </div>
    </div>
  );
}
