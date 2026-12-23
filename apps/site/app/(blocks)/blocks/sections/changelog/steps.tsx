"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import s from "./changelog.module.css";

const phases = [
  {
    id: "sync",
    title: "Offline sync",
    short: "Mar",
    date: "March 2026, shipped",
    text: "Edits merge on the device first, so two people can change the same file on the same flight.",
  },
  {
    id: "libraries",
    title: "Shared libraries",
    short: "Jul",
    date: "July 2026, shipped",
    text: "Keep one source for parts and drawings. Every project that uses them hears about a change.",
  },
  {
    id: "branching",
    title: "Branching",
    short: "Now",
    date: "January 2027, in progress",
    text: "Try a risky idea on a copy, compare it side by side, then merge the half that worked.",
  },
  {
    id: "hosting",
    title: "Self-hosting",
    short: "Jun",
    date: "June 2027, planned",
    text: "One container on your own hardware, with the same updates on the same day.",
  },
];
const CURRENT = 2;
const N = phases.length;

/** Height of each step as a share of the stage. */
const RISE = [0.13, 0.35, 0.6, 0.9];
const CELLS = 44;
const PITCH = 9;
const BLEED = 150;

type Rgb = [number, number, number];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: Rgb, b: Rgb, t: number) =>
  `rgb(${a.map((v, i) => Math.round(v + ((b[i] ?? 0) - v) * t)).join(",")})`;
const hash = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
const noise = (x: number, y: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = (x - xi) ** 2 * (3 - 2 * (x - xi));
  const v = (y - yi) ** 2 * (3 - 2 * (y - yi));
  const top = hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u;
  const low = hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u;
  return top * (1 - v) + low * v;
};

function readRgb(ctx: CanvasRenderingContext2D, value: string): Rgb {
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const d = ctx.getImageData(0, 0, 1, 1).data;
  return [d[0] ?? 0, d[1] ?? 0, d[2] ?? 0];
}

/**
 * The staircase is one canvas. Every bar is a row of cells with its own temperature: a heat source
 * walks to the chosen step and spreads along it, and whatever it leaves behind cools by itself.
 */
function useForge(active: number) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    activeRef.current = active;
    wake.current();
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const stage = canvas?.parentElement;
    if (!canvas || !ctx || !stage) return;

    const css = getComputedStyle(canvas);
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!probe) return;
    const color = (name: string) => readRgb(probe, css.getPropertyValue(name));
    const metal = color("--sec-metal");
    const ember = color("--sec-ember");
    const accent = color("--sec-accent");
    const core = color("--sec-accent-fg");
    const rgba = (c: Rgb, a: number) => `rgba(${c.join(",")},${a})`;

    // Temperature to colour, the way steel cools: white, accent, ember, grey.
    const ramp = Array.from({ length: 101 }, (_, i) => {
      const t = i / 100;
      if (t < 0.3) return mix(metal, ember, t / 0.3);
      if (t < 0.68) return mix(ember, accent, (t - 0.3) / 0.38);
      return mix(accent, core, (t - 0.68) / 0.32);
    });

    const halo = document.createElement("canvas");
    halo.width = halo.height = 256;
    const hctx = halo.getContext("2d");
    if (hctx) {
      const g = hctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      g.addColorStop(0, rgba(accent, 0.5));
      g.addColorStop(0.18, rgba(accent, 0.24));
      g.addColorStop(0.5, rgba(accent, 0.06));
      g.addColorStop(1, rgba(accent, 0));
      hctx.fillStyle = g;
      hctx.fillRect(0, 0, 256, 256);
    }

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const heat = Array.from({ length: N }, () => new Float32Array(CELLS));
    const grown = new Float32Array(N);
    let head = CURRENT + 0.04;
    let reach = 0;
    let clock = 0;
    let last = 0;
    let raf = 0;
    let visible = true;
    let w = 0;
    let h = 0;
    let gap = 10;

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = stage.clientWidth;
      h = stage.clientHeight;
      gap = w < 700 ? 6 : 10;
      canvas.width = Math.round((w + BLEED * 2) * dpr);
      canvas.height = Math.round((h + BLEED * 2) * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, BLEED * dpr, BLEED * dpr);
      draw();
    };

    const step = (dt: number) => {
      clock += dt;
      const goal = activeRef.current;
      for (let i = 0; i < N; i++) {
        const t = clamp((clock - 0.15 - i * 0.16) / 1.1);
        grown[i] = 1 - (1 - t) ** 4;
      }
      if (clock < 1.05) return;

      const inside = head > goal && head < goal + 1;
      const centre = goal + 0.5;
      head += (centre - head) * (1 - Math.exp(-dt * (inside ? 3.2 : 6.5)));
      reach = inside ? reach + dt * 1.25 : 0.16;

      for (let i = 0; i < N; i++) {
        const row = heat[i];
        if (!row) continue;
        for (let k = 0; k < CELLS; k++) {
          const u = (k + 0.5) / CELLS;
          const d = Math.abs(i + u - head);
          const lit = i === goal || !inside ? clamp((reach - d) / 0.1) : 0;
          const edge = 1 - 0.36 * Math.abs(u * 2 - 1) ** 2.4;
          const breathe = 1 + 0.035 * Math.sin(clock * 1.7 + k * 0.32) * lit;
          const target = lit * edge * breathe;
          const now = row[k] ?? 0;
          row[k] = now + (target - now) * (1 - Math.exp(-dt * (target > now ? 7 : 1.9)));
        }
      }
    };

    const settle = () => {
      grown.fill(1);
      clock = 10;
      head = activeRef.current + 0.5;
      reach = 1;
      heat.forEach((row, i) => {
        for (let k = 0; k < CELLS; k++) {
          const u = (k + 0.5) / CELLS;
          row[k] = i === activeRef.current ? 1 - 0.36 * Math.abs(u * 2 - 1) ** 2.4 : 0;
        }
      });
    };

    const draw = () => {
      ctx.clearRect(-BLEED, -BLEED, w + BLEED * 2, h + BLEED * 2);
      const col = (w - gap * (N - 1)) / N;
      const thick = w < 700 ? 5 : 8;
      for (let i = 0; i < N; i++) {
        const row = heat[i];
        const g = grown[i] ?? 0;
        if (!row || g <= 0) continue;
        const x0 = i * (col + gap);
        const top = h - h * (RISE[i] ?? 0) * g;
        const cell = col / CELLS;
        const body = h - top;

        // The riser: a faint face and two hairlines, so each bar reads as the top of a step.
        const face = ctx.createLinearGradient(0, top, 0, h);
        face.addColorStop(0, rgba(metal, 0.3));
        face.addColorStop(1, rgba(metal, 0));
        ctx.globalAlpha = g;
        ctx.fillStyle = face;
        ctx.fillRect(x0, top, col, body);
        ctx.fillRect(x0, top, 1, body);
        ctx.fillRect(x0 + col - 1, top, 1, body);

        // Grain hanging under the bar. It lights up as the metal above it does.
        const depth = Math.min(body, h * 0.34);
        for (let x = PITCH / 2; x < col; x += PITCH) {
          const t = row[Math.min(CELLS - 1, Math.floor(x / cell))] ?? 0;
          for (let y = thick + 7; y < depth; y += PITCH) {
            const fall = 1 - y / depth;
            const n = noise(x / 46 + i * 9, y / 34 + i * 5);
            const cold = clamp(n - 0.22) * fall * 1.1 * g;
            const hot = clamp(t * 1.25 - (1 - fall) * 0.85) * (0.25 + n * 0.75);
            const a = Math.max(cold, hot);
            if (a < 0.015) continue;
            ctx.globalAlpha = a;
            ctx.fillStyle = hot > cold ? rgba(accent, 1) : (ramp[0] ?? "");
            const size = hot > cold ? 2.4 : 2;
            ctx.fillRect(x0 + x, top + y, size, size);
          }
        }

        ctx.globalCompositeOperation = "lighter";
        for (let k = 0; k < CELLS; k += 2) {
          const t = row[k] ?? 0;
          if (t < 0.02) continue;
          const cx = x0 + (k + 1) * cell;
          const size = Math.min(BLEED * 1.9, col * 0.95);
          ctx.globalAlpha = t * t * 0.3;
          ctx.drawImage(halo, cx - size / 2, top + thick / 2 - size / 2, size, size);
        }
        ctx.globalCompositeOperation = "source-over";

        const bar = ctx.createLinearGradient(x0, 0, x0 + col, 0);
        for (let k = 0; k < CELLS; k++) {
          bar.addColorStop((k + 0.5) / CELLS, ramp[Math.round(clamp(row[k] ?? 0) * 100)] ?? "");
        }
        ctx.globalAlpha = Math.min(1, g * 2);
        ctx.fillStyle = bar;
        ctx.fillRect(x0, top, col, thick);
        ctx.globalAlpha = 1;
      }
    };

    const frame = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      step(dt);
      draw();
      raf = requestAnimationFrame(frame);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (still.matches) {
        settle();
        draw();
      } else if (visible) {
        raf = requestAnimationFrame(frame);
      }
    };
    wake.current = () => {
      if (still.matches) run();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      run();
    });
    io.observe(stage);
    still.addEventListener("change", run);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      still.removeEventListener("change", run);
    };
  }, []);

  return canvasRef;
}

export function Steps() {
  const [active, setActive] = useState(CURRENT);
  const canvas = useForge(active);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent) => {
    const next = {
      ArrowRight: (active + 1) % N,
      ArrowLeft: (active + N - 1) % N,
      Home: 0,
      End: N - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className={s.steps}>
      <div className={s.stage} aria-hidden="true">
        <canvas ref={canvas} className={s.canvas} />
      </div>
      <div role="tablist" aria-label="Roadmap phases" className={s.tabs} onKeyDown={onKey}>
        {phases.map((p, i) => (
          <button
            key={p.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`phase-${p.id}`}
            aria-controls={`panel-${p.id}`}
            aria-selected={i === active}
            aria-label={`${p.title}, ${p.date}`}
            tabIndex={i === active ? 0 : -1}
            className={s.tab}
            onClick={() => setActive(i)}
          >
            <span className={s.name}>{p.title}</span>
            <span className={s.date}>{p.date}</span>
            <span className={s.short}>{p.short}</span>
          </button>
        ))}
      </div>
      <div className={s.panels}>
        {phases.map((p, i) => (
          <div
            key={p.id}
            role="tabpanel"
            id={`panel-${p.id}`}
            aria-labelledby={`phase-${p.id}`}
            hidden={i !== active}
            className={s.panel}
            style={{ gridColumn: i + 1 }}
          >
            <p className={s.panelName}>{p.title}</p>
            <p className={s.panelDate}>{p.date}</p>
            <p className={s.text}>{p.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
