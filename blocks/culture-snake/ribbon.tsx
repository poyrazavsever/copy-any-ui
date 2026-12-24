"use client";

import { type ReactNode, useEffect, useRef } from "react";
import s from "./culture-snake.module.css";
import { band, HOMES, type Knot, lay, NODES } from "./curve";

type Shape = keyof typeof HOMES;

const SHAPES = ["wide", "tall"] as const;
const LAID = { wide: lay(HOMES.wide.through), tall: lay(HOMES.tall.through) };
const gapOf = (p: Knot[]) => Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]);
const still = (shape: Shape) => band(LAID[shape], HOMES[shape].width, gapOf(LAID[shape]));

/** Pull back to the resting line, pull between neighbours, and how fast it calms down. */
const HOME = 15;
const TIGHT = 1500;
const CALM = 1.9;
/** How many neighbours come along when the ribbon is taken. */
const REACH = 7;

function Layer({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      {SHAPES.map((shape) => (
        <path key={shape} data-shape={shape} d={still(shape)} />
      ))}
    </svg>
  );
}

/** The ribbon lies under the words once in full, and once more, sheer, over the words it covers. */
export function Ribbon({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    const area = el?.closest("main");
    const svg = el?.querySelector("svg");
    if (!el || !area || !svg) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = matchMedia("(max-width: 820px)");

    let shape: Shape = "wide";
    let home = LAID.wide;
    let rest = 1;
    let paths: SVGPathElement[] = [];
    const off = Array.from({ length: NODES }, (): Knot => [0, 0]);
    const speed = Array.from({ length: NODES }, (): Knot => [0, 0]);
    const now = Array.from({ length: NODES }, (): Knot => [0, 0]);

    const pointer = { x: 0, y: 0, here: false };
    const slow = { x: 0, y: 0, pull: 0 };
    const held = { id: -1, node: 0, x: 0, y: 0 };
    let time = 0;
    let last = 0;
    let frame = 0;
    let seen = true;

    const choose = () => {
      shape = narrow.matches ? "tall" : "wide";
      home = LAID[shape];
      rest = gapOf(home);
      paths = [...el.querySelectorAll<SVGPathElement>(`[data-shape="${shape}"]`)];
      for (const list of [off, speed]) for (const p of list) p[0] = p[1] = 0;
      draw();
    };

    const draw = () => {
      home.forEach((p, i) => {
        now[i][0] = p[0] + off[i][0];
        now[i][1] = p[1] + off[i][1];
      });
      const d = band(now, HOMES[shape].width, rest);
      for (const path of paths) path.setAttribute("d", d);
    };

    const kernel = (i: number) => {
      const t = (i - held.node) / REACH;
      return Math.abs(t) < 1 ? Math.cos((t * Math.PI) / 2) ** 2 : 0;
    };

    const push = (dt: number) => {
      for (let i = 1; i < NODES - 1; i++) {
        const [hx, hy] = home[i];
        // Breathing: a slow wave that runs along it for ever.
        const a = Math.sin(time * 0.9 - i * 0.3) * 11;
        const b = Math.cos(time * 0.62 - i * 0.24) * 9;
        const dx = slow.x - hx;
        const dy = slow.y - hy;
        const near = Math.exp(-(dx * dx + dy * dy) / 52000) * 0.34 * slow.pull;
        const grip = held.id < 0 ? 0 : kernel(i);
        for (const k of [0, 1] as const) {
          const want = (k ? b + dy * near : a + dx * near) * (1 - grip);
          let force =
            (want - off[i][k]) * HOME +
            (off[i - 1][k] + off[i + 1][k] - 2 * off[i][k]) * TIGHT -
            speed[i][k] * CALM;
          if (grip) {
            const to = (k ? pointer.y - held.y : pointer.x - held.x) * grip;
            force += (to - off[i][k]) * 900 * grip - speed[i][k] * 34 * grip;
          }
          speed[i][k] += force * dt;
        }
      }
      for (let i = 1; i < NODES - 1; i++) {
        off[i][0] += speed[i][0] * dt;
        off[i][1] += speed[i][1] * dt;
      }
    };

    const step = (t: number) => {
      const dt = last ? Math.min(0.034, (t - last) / 1000) : 1 / 60;
      last = t;
      time += dt;
      const ease = 1 - Math.exp(-dt * 1.7);
      slow.x += (pointer.x - slow.x) * ease;
      slow.y += (pointer.y - slow.y) * ease;
      slow.pull += ((pointer.here ? 1 : 0) - slow.pull) * ease;
      const parts = Math.ceil(dt / 0.0045);
      for (let i = 0; i < parts; i++) push(dt / parts);
      draw();
      frame = requestAnimationFrame(step);
    };

    const run = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      if (calm.matches) {
        choose();
        return;
      }
      if (seen && !document.hidden) frame = requestAnimationFrame(step);
    };

    /** Where the pointer is on the ribbon's own scale. */
    const locate = (e: PointerEvent) => {
      const r = svg.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * 100,
        y: ((e.clientY - r.top) / r.height) * 100,
      };
    };
    const nearest = (p: { x: number; y: number }) => {
      let node = 0;
      let far = 1e9;
      now.forEach(([x, y], i) => {
        const d = Math.hypot(x - p.x, y - p.y);
        if (d < far) {
          far = d;
          node = i;
        }
      });
      return { node, on: far < HOMES[shape].width * 0.52 };
    };
    const busy = (e: Event) => (e.target as Element).closest("a, button");

    const move = (e: PointerEvent) => {
      const p = locate(e);
      const vx = p.x - pointer.x;
      const vy = p.y - pointer.y;
      const fresh = !pointer.here;
      if (fresh) {
        slow.x = p.x;
        slow.y = p.y;
      }
      Object.assign(pointer, p, { here: true });
      if (calm.matches || held.id >= 0) return;
      const { node, on } = nearest(p);
      area.style.cursor = on && !busy(e) ? "grab" : "";
      // Brushing past leaves a small wave.
      if (on && !fresh)
        for (let i = Math.max(1, node - 5); i <= Math.min(NODES - 2, node + 5); i++) {
          const w = Math.cos(((i - node) / 6) * (Math.PI / 2)) ** 2;
          speed[i][0] += Math.max(-60, Math.min(60, vx)) * w * 0.9;
          speed[i][1] += Math.max(-60, Math.min(60, vy)) * w * 0.9;
        }
    };
    const down = (e: PointerEvent) => {
      if (calm.matches || e.button || busy(e)) return;
      const p = locate(e);
      const { node, on } = nearest(p);
      if (!on) return;
      Object.assign(pointer, p, { here: true });
      Object.assign(held, { id: e.pointerId, node, x: p.x - off[node][0], y: p.y - off[node][1] });
      area.style.cursor = "grabbing";
      area.setPointerCapture(e.pointerId);
      if (e.pointerType === "mouse") e.preventDefault();
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId === held.id) {
        held.id = -1;
        area.style.cursor = "";
      }
      if (e.pointerType !== "mouse") pointer.here = false;
    };
    const leave = () => {
      if (held.id < 0) pointer.here = false;
    };

    const eye = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      run();
    });
    choose();
    // One pluck to say hello.
    const hello = setTimeout(() => {
      if (calm.matches || held.id >= 0) return;
      const at = shape === "wide" ? 24 : 18;
      for (let i = at - 6; i <= at + 6; i++)
        speed[i][1] -= 260 * Math.cos(((i - at) / 7) * (Math.PI / 2)) ** 2;
    }, 700);

    eye.observe(area);
    calm.addEventListener("change", run);
    narrow.addEventListener("change", choose);
    document.addEventListener("visibilitychange", run);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerdown", down);
    area.addEventListener("pointerup", up);
    area.addEventListener("pointercancel", up);
    area.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(hello);
      eye.disconnect();
      calm.removeEventListener("change", run);
      narrow.removeEventListener("change", choose);
      document.removeEventListener("visibilitychange", run);
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerdown", down);
      area.removeEventListener("pointerup", up);
      area.removeEventListener("pointercancel", up);
      area.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={box} className={s.words}>
      <Layer className={s.under} />
      {children}
      <Layer className={s.over} />
    </div>
  );
}
