"use client";

import { ArrowUpRight } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { grid, rows } from "./dots";
import s from "./location.module.css";
import { type Region, regions } from "./regions";

type Dot = { x: number; y: number; size: number };

/** Unpacks the run-length rows. Dots shrink towards the rim so the land fades out like a halftone. */
function unpack(): Dot[] {
  const dots: Dot[] = [];
  rows.forEach((row, j) => {
    if (!row) return;
    const runs = row.split(" ").map(Number);
    const y = grid.y0 + (j * grid.step * Math.sqrt(3)) / 2;
    for (let r = 0; r < runs.length; r += 2) {
      for (let i = runs[r]; i < runs[r] + runs[r + 1]; i++) {
        const x = grid.x0 + (j % 2 ? grid.step / 2 : 0) + i * grid.step;
        const rim = Math.hypot((x - 40) / 640, (y + 10) / 440);
        const size = Math.min(1, (1 - rim) / 0.42);
        if (size > 0.12) dots.push({ x, y, size });
      }
    }
  });
  return dots;
}

/** Map units back to a readable latitude and longitude (inverse Lambert conformal conic). */
function toLatLon(x: number, y: number) {
  const rad = Math.PI / 180;
  const t = (deg: number) => Math.tan(Math.PI / 4 + (deg * rad) / 2);
  const n = Math.log(Math.cos(40 * rad) / Math.cos(62 * rad)) / Math.log(t(62) / t(40));
  const f = (Math.cos(40 * rad) * t(40) ** n) / n;
  const px = x / 1000;
  const py = y / 1000 + f / t(50) ** n;
  const lat = (2 * Math.atan((f / Math.hypot(px, py)) ** (1 / n)) - Math.PI / 2) / rad;
  const lon = Math.atan2(px, py) / n / rad + 14;
  return `${Math.abs(lat).toFixed(3)}° ${lat < 0 ? "S" : "N"}  ${Math.abs(lon).toFixed(3)}° ${lon < 0 ? "W" : "E"}`;
}

const WAVE_MS = 2100;
const WAVE_REACH = 420;

export function TrailMap({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const coords = useRef<HTMLParagraphElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLFieldSetElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const pins = useRef<(HTMLButtonElement | null)[]>([]);
  const travel = useRef<(i: number) => void>(() => {});
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);

  const choose = useCallback((i: number) => {
    setActive(i);
    travel.current(i);
  }, []);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const dots = unpack();
    const css = getComputedStyle(el);
    const color = {
      land: css.getPropertyValue("--sec-land"),
      near: css.getPropertyValue("--sec-land-near"),
      wave: css.getPropertyValue("--sec-accent"),
    };

    let w = 0;
    let h = 0;
    let current: Region = regions[0];
    let first = true;
    let frame = 0;
    let last = 0;
    let visible = true;
    let busy: { left: number; right: number; top: number; bottom: number }[] = [];
    // Camera: map point under the focus spot, and the log of the zoom so zooming feels even.
    const cam = { x: 30, y: -10, k: 0, vx: 0, vy: 0, vk: 0 };
    const waves: { x: number; y: number; start: number }[] = [];
    let lit = { x: current.x, y: current.y, amount: 0 };

    const phone = () => w < 860;
    const base = () => (phone() ? Math.max(w / 560, 0.72) : Math.max(w / 1010, h / 700));
    const goal = () => Math.log(base() * (first ? 1.08 : current.zoom));
    const focus = () => (phone() ? [w * 0.34, h * 0.56] : [w * 0.5, h * 0.6]);

    const draw = (now: number) => {
      const k = Math.exp(cam.k);
      const [fx, fy] = focus();
      const toX = (x: number) => fx + (x - cam.x) * k;
      const toY = (y: number) => fy + (y - cam.y) * k;
      const r = grid.step * k * 0.27;

      ctx.clearRect(0, 0, w, h);
      const land = new Path2D();
      const near = new Path2D();
      // Dots riding a wave are sorted into a few brightness steps so each step is one fill.
      const crest = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
      for (const d of dots) {
        let x = toX(d.x);
        let y = toY(d.y);
        if (x < -9 || y < -9 || x > w + 9 || y > h + 9) continue;
        let lift = 0;
        for (const wave of waves) {
          const t = (now - wave.start) / WAVE_MS;
          if (t <= 0 || t >= 1) continue;
          const dist = Math.hypot(d.x - wave.x, d.y - wave.y);
          const front = WAVE_REACH * (1 - (1 - t) ** 2.2);
          const gap = (dist - front) / (13 + 20 * t);
          if (Math.abs(gap) > 2.4) continue;
          const push = Math.exp(-gap * gap) * (1 - t) ** 1.1;
          if (push < 0.04) continue;
          lift = Math.max(lift, push);
          if (dist > 1) {
            x += ((d.x - wave.x) / dist) * push * r * 1.5;
            y += ((d.y - wave.y) / dist) * push * r * 1.5;
          }
        }
        const reach = Math.hypot(d.x - lit.x, d.y - lit.y);
        const glow = lit.amount * Math.max(0, 1 - reach / 62);
        const size = r * d.size * (1 + lift * 0.75 + glow * 0.4);
        const path =
          lift > 0.08 ? crest[Math.min(3, Math.floor(lift * 4))] : glow > 0.05 ? near : land;
        path.moveTo(x + size, y);
        path.arc(x, y, size, 0, Math.PI * 2);
      }
      ctx.fillStyle = color.land;
      ctx.fill(land);
      ctx.fillStyle = color.near;
      ctx.fill(near);
      crest.forEach((path, i) => {
        ctx.fillStyle = color.near;
        ctx.globalAlpha = 1;
        ctx.fill(path);
        ctx.fillStyle = color.wave;
        ctx.globalAlpha = 0.25 + i * 0.25;
        ctx.fill(path);
      });
      ctx.globalAlpha = 1;

      regions.forEach((region, i) => {
        const pin = pins.current[i];
        if (!pin) return;
        const x = toX(region.x);
        const y = toY(region.y);
        // A pin passing behind the copy or the list steps aside instead of glowing through the text.
        const covered = busy.some(
          (b) => x > b.left - 22 && x < b.right + 22 && y > b.top - 22 && y < b.bottom + 22,
        );
        pin.style.transform = `translate(${x}px, ${y}px)`;
        pin.dataset.covered = String(covered);
      });
      if (card.current) {
        card.current.style.transform = `translate(${toX(current.x)}px, ${toY(current.y)}px)`;
      }
      if (coords.current) coords.current.textContent = toLatLon(cam.x, cam.y);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      // Critically damped spring: keeps its speed when a new region is picked mid-flight.
      const stiff = 4.6;
      const pull = (value: number, speed: number, to: number) =>
        speed + (stiff * stiff * (to - value) - 2 * stiff * speed) * dt;
      cam.vx = pull(cam.x, cam.vx, current.x);
      cam.vy = pull(cam.y, cam.vy, current.y);
      cam.vk = pull(cam.k, cam.vk, goal());
      cam.x += cam.vx * dt;
      cam.y += cam.vy * dt;
      cam.k += cam.vk * dt;
      lit.amount += (1 - lit.amount) * (1 - Math.exp(-dt * 3.2));
      while (waves.length && now - waves[0].start > WAVE_MS) waves.shift();
      draw(now);

      const moving =
        Math.abs(cam.vx) + Math.abs(cam.vy) > 0.4 ||
        Math.abs(cam.vk) > 0.002 ||
        lit.amount < 0.995 ||
        waves.length > 0;
      frame = moving && visible ? requestAnimationFrame(tick) : 0;
    };

    const wake = () => {
      if (frame || !visible) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const settle = () => {
      Object.assign(cam, { x: current.x, y: current.y, k: goal(), vx: 0, vy: 0, vk: 0 });
      waves.length = 0;
      lit.amount = 1;
      draw(0);
    };

    travel.current = (i) => {
      const next = regions[i];
      const far = Math.hypot(next.x - current.x, next.y - current.y);
      current = next;
      first = false;
      lit = { x: next.x, y: next.y, amount: 0 };
      if (still.matches) return settle();
      // Long trips lift off a little before coming back down.
      cam.vk -= Math.min(1.5, far / 230);
      const now = performance.now();
      waves.push(
        { x: next.x, y: next.y, start: now + 260 },
        { x: next.x, y: next.y, start: now + 640 },
      );
      wake();
    };

    const measure = () => {
      const box = el.getBoundingClientRect();
      busy = [copy.current, list.current].flatMap((node) => {
        const r = node?.getBoundingClientRect();
        if (!r) return [];
        const { left, top } = box;
        return {
          left: r.left - left,
          right: r.right - left,
          top: r.top - top,
          bottom: r.bottom - top,
        };
      });
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const fresh = w === 0;
      w = box.width;
      h = box.height;
      cv.width = Math.round(w * ratio);
      cv.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (still.matches || !fresh) return settle();
      cam.k = Math.log(base() * 0.86);
      const now = performance.now();
      waves.push(
        { x: current.x, y: current.y, start: now + 350 },
        { x: current.x, y: current.y, start: now + 760 },
      );
      draw(now);
      wake();
    };

    const resize = new ResizeObserver(measure);
    resize.observe(el);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && w) wake();
    });
    seen.observe(el);
    setReady(true);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
    };
  }, []);

  const region = regions[active];

  return (
    <div ref={root} className={s.stage} data-ready={ready}>
      {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: the canvas is decoration and never takes focus */}
      <canvas ref={canvas} className={s.map} aria-hidden="true" />
      <div className={s.shade} aria-hidden="true" />

      <div className={s.pins} aria-hidden="true">
        {regions.map((r, i) => (
          <button
            key={r.name}
            ref={(node) => {
              pins.current[i] = node;
            }}
            type="button"
            tabIndex={-1}
            className={s.pin}
            data-active={i === active}
            onClick={() => choose(i)}
          />
        ))}
      </div>

      <div ref={copy} className={s.copy}>
        {children}
      </div>
      <p ref={coords} className={s.coords} aria-hidden="true" />

      <fieldset ref={list} className={s.regions}>
        <legend className={s.legend}>Choose a region</legend>
        <span
          className={s.marker}
          aria-hidden="true"
          style={{ transform: `translateY(${active * 100}%)` }}
        />
        {regions.map((r, i) => (
          <button
            key={r.name}
            type="button"
            className={s.region}
            aria-pressed={i === active}
            onClick={() => choose(i)}
          >
            {r.name}
          </button>
        ))}
      </fieldset>

      <div ref={card} className={s.anchor} aria-live="polite">
        <article key={region.name} id="hut" className={s.card}>
          {/* biome-ignore lint/performance/noImgElement: small local photo that swaps with the region */}
          <img src={region.photo} alt={region.alt} width={520} height={390} />
          <h3>{region.hut}</h3>
          <p>{region.detail}</p>
          <a href="#hut" aria-label={`See ${region.hut}`}>
            <ArrowUpRight aria-hidden="true" />
          </a>
        </article>
      </div>

      <div className={s.preload} aria-hidden="true">
        {regions.map((r) => (
          // biome-ignore lint/performance/noImgElement: warms the cache so the card never opens empty
          <img key={r.name} src={r.photo} alt="" loading="lazy" />
        ))}
      </div>
    </div>
  );
}
