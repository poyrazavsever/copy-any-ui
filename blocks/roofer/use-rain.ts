"use client";

import { type RefObject, useEffect, useRef } from "react";
import type { Place } from "./data";
import { insideHouse, project, RIDGE_Y, roofAt, WING_START, WING_X } from "./geometry";

type Drop = {
  phase: "fall" | "run" | "leak";
  x: number;
  y: number;
  z: number;
  speed: number;
  dx: number;
  dy: number;
  /** How far it has run, the tail is never longer than that. */
  ran: number;
  fed: boolean;
};
type Ring = { x: number; y: number; z: number; age: number; hot: boolean };

const SKY = 15;
const FALLING = 120;
/** Nobody has touched the roof for this long: let the rain stop. */
const PATIENCE = 40000;

/** Where fresh water starts so that it always reaches the chosen place. */
function feed(place: Place): [number, number] {
  const [x, y] = place.at;
  const wide = (Math.random() - 0.5) * 0.3;
  switch (place.id) {
    case "ridge":
      return [x + wide, RIDGE_Y + 0.02];
    case "valley": {
      const d = 0.2 + Math.random() * 0.6;
      return [WING_X + d + 0.05, WING_START + d];
    }
    case "chimney":
      return [x + 0.06 + Math.abs(wide) * 0.5, 3.6];
    case "flat":
      return [x + wide * 5, y + (Math.random() - 0.5) * 2];
    case "gutter":
      return [x + wide * 4, 5.6 + Math.random()];
    case "vent":
      return [x + wide * 0.6, 3.6];
    default:
      return [x + wide, y - 1.5 - Math.random() * 0.7];
  }
}

/**
 * Rain in metres, not in pixels: it falls on the real roof shape, runs down the steepest way,
 * and at a broken place it drops straight through to the floor below.
 */
export function useRain(
  canvas: RefObject<HTMLCanvasElement | null>,
  drawing: RefObject<SVGSVGElement | null>,
  place: Place,
  leaking: boolean,
  raining: boolean,
  onTired: () => void,
) {
  const now = useRef({ place, leaking });
  const tired = useRef(onTired);
  tired.current = onTired;

  useEffect(() => {
    now.current = { place, leaking };
  }, [place, leaking]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new choice starts the patience again
  useEffect(() => {
    if (!raining) return;
    const id = setTimeout(() => tired.current(), PATIENCE);
    return () => clearTimeout(id);
  }, [raining, place, leaking]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: standing still, a new choice needs a new picture
  useEffect(() => {
    const el = canvas.current;
    const svg = drawing.current;
    const g = el?.getContext("2d");
    const root = el?.closest("section");
    if (!el || !svg || !g || !root) return;

    const css = getComputedStyle(root);
    const cool = css.getPropertyValue("--page-rain").trim();
    const hot = css.getPropertyValue("--page-accent").trim();
    let drops: Drop[] = [];
    let rings: Ring[] = [];
    let next = 0;
    let scale = 1;
    let left = 0;
    let top = 0;
    let wide = 0;
    let high = 0;

    const put = (d: Drop, high0: number): Drop => {
      for (let i = 0; i < 8; i++) {
        d.x = -4 + Math.random() * 22;
        d.y = -4 + Math.random() * 17;
        // Most of it should land on the roof.
        if (roofAt(d.x, d.y) || Math.random() < 0.3) break;
      }
      d.z = high0;
      d.phase = "fall";
      d.speed = 15 + Math.random() * 4;
      d.ran = 0;
      return d;
    };
    const blank = (): Drop => ({
      phase: "fall",
      x: 0,
      y: 0,
      z: 0,
      speed: 0,
      dx: 0,
      dy: 0,
      ran: 0,
      fed: false,
    });
    for (let i = 0; i < FALLING; i++) drops.push(put(blank(), Math.random() * SKY));

    const step = (dt: number) => {
      const { place: p, leaking: open } = now.current;
      const [px, py, pz] = p.at;
      next -= dt;
      if (next <= 0) {
        next += 0.13;
        const [x, y] = feed(p);
        drops.push({ ...blank(), phase: "run", x, y, z: roofAt(x, y), speed: 0.5, fed: true });
      }
      const keep: Drop[] = [];
      for (const d of drops) {
        let alive = true;
        if (d.phase === "fall") {
          d.z -= d.speed * dt;
          const h = roofAt(d.x, d.y);
          if (d.z <= h) {
            if (h) {
              d.phase = "run";
              d.z = h;
              d.speed = 0.5;
            } else {
              if (rings.length < 40) rings.push({ x: d.x, y: d.y, z: 0, age: 0, hot: false });
              put(d, SKY);
            }
          } else if (!h) {
            const [a, b] = project(d.x, d.y, d.z);
            if ((d.x < 11 || d.y < 1) && d.y < 7 && insideHouse(a, b)) put(d, SKY);
          }
        } else if (d.phase === "run") {
          const e = 0.1;
          const gx = roofAt(d.x + e, d.y) - roofAt(d.x - e, d.y);
          const gy = roofAt(d.x, d.y + e) - roofAt(d.x, d.y - e);
          const len = Math.hypot(gx, gy);
          const onFlat = d.x > 11.25;
          if (onFlat) {
            const far = Math.hypot(px - d.x, py - d.y);
            if (p.id === "flat" && open && far > 0.05) {
              d.dx = (px - d.x) / far;
              d.dy = (py - d.y) / far;
            } else {
              d.dx = 0.25;
              d.dy = 1;
            }
          } else if (len > 0.001) {
            d.dx = -gx / len;
            d.dy = -gy / len;
          }
          d.speed = Math.min(d.speed + dt * 2.4, onFlat ? 0.9 : 2.3);
          const go = d.speed * dt;
          d.x += d.dx * go;
          d.y += d.dy * go;
          d.ran += go;
          const h = roofAt(d.x, d.y);
          const reach = p.id === "flat" ? 0.12 : p.id === "gutter" ? 0.75 : 0.24;
          const near =
            p.id === "gutter"
              ? d.y > 7.25 && Math.abs(d.x - px) < reach
              : Math.hypot(d.x - px, d.y - py) < reach;
          if (open && near) {
            d.phase = "leak";
            d.x = px;
            d.y = py;
            d.z = pz;
            d.speed = 0.6;
          } else if (h < d.z - 0.6 || !h) {
            alive = false;
          } else d.z = h;
        } else {
          d.speed += 9.8 * dt;
          d.z -= d.speed * dt;
          if (d.z <= p.floor || !open) {
            if (open) rings.push({ x: px, y: py, z: p.floor, age: 0, hot: true });
            alive = false;
          }
        }
        if (alive) keep.push(d);
        else if (!d.fed) keep.push(put(d, SKY));
      }
      drops = keep;
      for (const r of rings) r.age += dt * (r.hot ? 1.3 : 2.6);
      rings = rings.filter((r) => r.age < 1);
    };

    const at = (x: number, y: number, z: number) => {
      const [a, b] = project(x, y, z);
      return [left + a * scale, top + b * scale] as const;
    };

    const paint = () => {
      g.clearRect(0, 0, wide, high);
      g.lineCap = "round";
      const thin = Math.max(1, scale * 2.2);
      for (const d of drops) {
        const [a, b] = at(d.x, d.y, d.z);
        g.beginPath();
        g.moveTo(a, b);
        if (d.phase === "fall") {
          const [c, e] = at(d.x, d.y, d.z + 0.8);
          g.lineTo(c, e);
          g.strokeStyle = cool;
          g.globalAlpha = 0.42;
          g.lineWidth = thin;
        } else if (d.phase === "run") {
          const tail = Math.min(d.ran, d.fed ? 0.42 : 0.3);
          const tx = d.x - d.dx * tail;
          const ty = d.y - d.dy * tail;
          const [c, e] = at(tx, ty, roofAt(tx, ty) || d.z);
          g.lineTo(c, e);
          g.strokeStyle = cool;
          g.globalAlpha = d.fed ? 0.95 : 0.6;
          g.lineWidth = d.fed ? thin * 1.7 : thin * 1.2;
        } else {
          const [c, e] = at(d.x, d.y, d.z + 0.34);
          g.lineTo(c, e);
          g.strokeStyle = hot;
          g.globalAlpha = 1;
          g.lineWidth = Math.max(3, scale * 9);
        }
        g.stroke();
      }
      for (const r of rings) {
        const [a, b] = at(r.x, r.y, r.z);
        const size = (r.hot ? 12 + 60 * r.age : 4 + 14 * r.age) * scale;
        g.beginPath();
        g.ellipse(a, b, size, size * 0.574, 0, 0, Math.PI * 2);
        g.strokeStyle = r.hot ? hot : cool;
        g.globalAlpha = (1 - r.age) * (r.hot ? 0.9 : 0.5);
        g.lineWidth = r.hot ? Math.max(1.5, scale * 5) : thin;
        g.stroke();
      }
      g.globalAlpha = 1;
    };

    const measure = () => {
      const box = el.getBoundingClientRect();
      const m = svg.getScreenCTM();
      if (!m || !box.width) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      wide = box.width;
      high = box.height;
      el.width = Math.round(wide * dpr);
      el.height = Math.round(high * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      scale = m.a;
      left = m.e - box.left;
      top = m.f - box.top;
      paint();
    };

    // The very first picture is already in full rain.
    for (let i = 0; i < 90; i++) step(1 / 30);
    const size = new ResizeObserver(measure);
    size.observe(el);
    size.observe(svg);
    if (!raining) return () => size.disconnect();

    let frame = 0;
    let last = 0;
    let onScreen = true;
    const tick = (t: number) => {
      step(Math.min((t - last) / 1000, 0.04));
      last = t;
      paint();
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (!onScreen || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const see = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync();
    });
    see.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      see.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [canvas, drawing, raining, raining ? "" : `${place.id}-${leaking}`]);
}
