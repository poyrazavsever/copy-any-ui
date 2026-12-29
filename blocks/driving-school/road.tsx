"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
import s from "./driving-school.module.css";

export type Side = "left" | "right";
const X = { left: 0, right: 100 };
/** How far the bend keeps going straight before it turns. Shared by the drawing and the driving. */
const EASE = 0.72;

function Asphalt({ d, from, to }: { d: string; from: Side; to: Side }) {
  return (
    <svg
      className={s.road}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      data-road={`${from} ${to}`}
    >
      <path className={s.asphalt} d={d} />
      <path className={s.edge} d={d} />
      <path className={s.lanes} d={d} />
      <path className={s.dashes} d={d} />
    </svg>
  );
}

/** A straight piece of road with something to read beside it. */
export function Stop({
  side,
  id,
  className = "",
  labelledBy,
  paint,
  bay = false,
  children,
}: {
  side: Side;
  id?: string;
  className?: string;
  labelledBy?: string;
  /** A number painted on the free lane. */
  paint?: string;
  /** The road ends here in a parking bay. */
  bay?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`${s.lane} ${s.stop} ${className}`}
      data-side={side}
      aria-labelledby={labelledBy}
    >
      <Asphalt d={`M${X[side]} 0V100`} from={side} to={side} />
      {paint ? (
        <span className={s.paint} aria-hidden="true">
          {paint}
        </span>
      ) : null}
      {bay ? <span className={s.bay} data-bay="" aria-hidden="true" /> : null}
      <div className={s.beside}>{children}</div>
    </section>
  );
}

/** The road crosses the page to the other side. */
export function Bend({ from }: { from: Side }) {
  const to = from === "left" ? "right" : "left";
  const a = X[from];
  const b = X[to];
  return (
    <div className={`${s.lane} ${s.bend}`}>
      <Asphalt
        d={`M${a} 0C${a} ${EASE * 100} ${b} ${100 - EASE * 100} ${b} 100`}
        from={from}
        to={to}
      />
    </div>
  );
}

type Point = { x: number; y: number; s: number };
type Turn = { from: number; to: number; way: "l" | "r" };

/** The strip that holds road and car. The car follows the scroll along the lane. */
export function Route({ children }: { children: ReactNode }) {
  const map = useRef<HTMLDivElement>(null);
  const car = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = map.current;
    const body = car.current;
    if (!root || !body) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let path: Point[] = [];
    let turns: Turn[] = [];
    let dark = [0, 0];
    let startY = 0;
    let endY = 0;
    let at = -1;
    let frame = 0;
    let last = 0;

    const measure = () => {
      const box = root.getBoundingClientRect();
      const middle: { x: number; y: number }[] = [];
      const bends: { a: number; b: number; way: "l" | "r" }[] = [];
      let road = 0;
      for (const el of root.querySelectorAll<SVGElement>("[data-road]")) {
        const r = el.getBoundingClientRect();
        const [from, to] = (el.dataset.road ?? "").split(" ") as [Side, Side];
        const x0 = r.left - box.left + (X[from] / 100) * r.width;
        const x1 = r.left - box.left + (X[to] / 100) * r.width;
        const y0 = r.top - box.top;
        road ||= Number.parseFloat(getComputedStyle(el).strokeWidth);
        if (from === to) {
          middle.push({ x: x0, y: y0 }, { x: x0, y: y0 + r.height - 1 });
          continue;
        }
        if (!bends.length) startY = y0 + r.height / 2 - road * 0.23;
        const first = middle.length;
        for (let i = 0; i <= 60; i++) {
          const t = i / 60;
          const u = 1 - t;
          middle.push({
            x: x0 * (u ** 3 + 3 * u * u * t) + x1 * (3 * u * t * t + t ** 3),
            y:
              y0 +
              r.height * (3 * u * u * t * EASE + 3 * u * t * t * (1 - EASE) + t ** 3) * 0.998 +
              0.4,
          });
        }
        bends.push({ a: first, b: middle.length - 1, way: from === "right" ? "r" : "l" });
      }
      // Move from the centre line to the right-hand lane, seen from the wheel.
      let run = 0;
      path = middle.map((p, i) => {
        const before = middle[Math.max(0, i - 1)];
        const after = middle[Math.min(middle.length - 1, i + 1)];
        const dx = after.x - before.x;
        const dy = after.y - before.y;
        const long = Math.hypot(dx, dy) || 1;
        return { x: p.x - (dy / long) * road * 0.23, y: p.y + (dx / long) * road * 0.23, s: 0 };
      });
      path.forEach((p, i) => {
        if (i) run += Math.hypot(p.x - path[i - 1].x, p.y - path[i - 1].y);
        p.s = run;
      });
      const lead = Math.max(90, road * 1.5);
      turns = bends.flatMap(({ a, b, way }) => {
        const mid = path[Math.round((a + b) / 2)].s;
        const end = path[b].s;
        return [
          { from: path[a].s - lead, to: mid - (mid - path[a].s) * 0.35, way },
          { from: mid - (mid - path[a].s) * 0.15, to: end, way: way === "r" ? "l" : "r" },
        ];
      });
      const night = root.querySelector("[data-night]")?.getBoundingClientRect();
      dark = night ? [night.top - box.top, night.bottom - box.top] : [0, 0];
      const bay = root.querySelector("[data-bay]")?.getBoundingClientRect();
      endY = bay ? bay.top - box.top + bay.height / 2 : box.height;
    };

    /** Distance along the road for a height on the page, and back. */
    const byY = (y: number) => {
      let lo = 0;
      let hi = path.length - 1;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (path[m].y <= y) lo = m;
        else hi = m;
      }
      const a = path[lo];
      const b = path[hi];
      const t = Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y || 1)));
      return a.s + (b.s - a.s) * t;
    };
    const byS = (d: number) => {
      let lo = 0;
      let hi = path.length - 1;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (path[m].s <= d) lo = m;
        else hi = m;
      }
      const a = path[lo];
      const b = path[hi];
      const t = (d - a.s) / (b.s - a.s || 1);
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    };

    const goal = () => {
      const top = root.getBoundingClientRect().top + scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      const cruise = innerHeight * 0.55 - top;
      const ease = Math.min(700, max / 2);
      const start = Math.max(0, 1 - scrollY / ease);
      const stop = Math.max(0, 1 - (max - scrollY) / ease);
      const y = scrollY + cruise + (startY - cruise) * start + (endY - max - cruise) * stop;
      return byY(Math.min(endY, Math.max(0, y)));
    };

    const place = (speed: number) => {
      const half = body.offsetHeight * 0.3;
      const nose = byS(at + half);
      const tail = byS(at - half);
      const deg = (Math.atan2(nose.y - tail.y, nose.x - tail.x) * 180) / Math.PI + 90;
      const x = (nose.x + tail.x) / 2;
      const y = (nose.y + tail.y) / 2;
      body.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) translate(-50%, -50%) rotate(${deg.toFixed(2)}deg)`;
      const set = (key: string, value: string) => {
        if (body.dataset[key] !== value) body.dataset[key] = value;
      };
      set("turn", turns.find((t) => at >= t.from && at <= t.to)?.way ?? "");
      set("lights", y > dark[0] && y < dark[1] ? "on" : "off");
      set("gear", speed < -30 ? "r" : speed > 30 ? "d" : "p");
    };

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
      last = now;
      const gap = goal() - at;
      const step = gap * (1 - Math.exp(-7 * dt));
      at += step;
      const done = Math.abs(gap) < 0.4;
      if (done) at = goal();
      place(done ? 0 : step / dt);
      frame = done ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const settle = () => {
      measure();
      if (!path.length) return;
      at = goal();
      place(0);
      body.dataset.ready = "true";
    };

    settle();
    const watch = new ResizeObserver(settle);
    watch.observe(root);
    addEventListener("scroll", wake, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      removeEventListener("scroll", wake);
    };
  }, []);

  return (
    <div className={s.map} ref={map}>
      {children}
      <div
        className={s.car}
        ref={car}
        data-turn="l"
        data-lights="off"
        data-gear="p"
        aria-hidden="true"
      >
        <span className={s.beam} />
        <svg viewBox="0 0 60 120" role="presentation">
          <rect x="7" y="7" width="54" height="113" rx="14" fill="#14181d" opacity=".28" />
          <use href="#ds-car" />
          <rect x="21" y="64" width="18" height="18" rx="2" fill="#fff" />
          <path d="M27 67.500v11h7.500" fill="none" stroke="#0a55b5" strokeWidth="3.200" />
          <g className={s.brake}>
            <rect x="8" y="110" width="10" height="5" rx="2" />
            <rect x="42" y="110" width="10" height="5" rx="2" />
          </g>
          <g className={s.reverse}>
            <rect x="20" y="113" width="6" height="4" rx="1" />
            <rect x="34" y="113" width="6" height="4" rx="1" />
          </g>
          <g className={s.blinkLeft}>
            <circle cx="7" cy="15" r="6" />
            <circle cx="7" cy="106" r="6" />
          </g>
          <g className={s.blinkRight}>
            <circle cx="53" cy="15" r="6" />
            <circle cx="53" cy="106" r="6" />
          </g>
        </svg>
      </div>
    </div>
  );
}

export type Vars = CSSProperties & Record<`--${string}`, string | number>;
