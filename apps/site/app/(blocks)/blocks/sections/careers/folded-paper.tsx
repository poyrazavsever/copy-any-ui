"use client";

import { useEffect, useRef } from "react";
import s from "./careers.module.css";

/**
 * A sheet of card with creases. Each facet has a tilt (nx, ny); its brightness is how much that tilt faces
 * the light, and the light trails the cursor.
 */
const facets = [
  { pts: "500,0 925,0 925,262 500,262", nx: 0, ny: -0.75, c: [712, 120], g: [712, 262, 712, 0] },
  { pts: "0,0 500,0 500,262", nx: -0.35, ny: -0.95, c: [340, 90], g: [500, 262, 330, -60] },
  { pts: "0,0 500,262 0,520", nx: -1, ny: -0.1, c: [160, 260], g: [500, 262, 0, 262] },
  { pts: "0,520 500,262 500,655", nx: -0.6, ny: 0.55, c: [330, 480], g: [500, 500, 60, 400] },
  { pts: "0,520 500,655 0,900", nx: -0.95, ny: 0.3, c: [160, 690], g: [500, 655, 0, 690] },
  { pts: "0,900 500,655 500,900", nx: -0.3, ny: 1, c: [340, 820], g: [500, 655, 320, 960] },
  {
    pts: "500,655 925,655 925,900 500,900",
    nx: 0,
    ny: 0.8,
    c: [712, 780],
    g: [712, 655, 712, 900],
  },
  { pts: "925,655 1440,900 925,900", nx: 0.35, ny: 0.95, c: [1090, 820], g: [925, 655, 1110, 960] },
  { pts: "925,655 1440,420 1440,900", nx: 1, ny: 0.15, c: [1270, 660], g: [925, 655, 1440, 655] },
  { pts: "925,262 1440,420 925,655", nx: 0.55, ny: -0.5, c: [1100, 440], g: [925, 440, 1380, 520] },
  { pts: "925,262 1440,0 1440,420", nx: 0.95, ny: -0.3, c: [1270, 230], g: [925, 262, 1440, 230] },
  { pts: "925,0 1440,0 925,262", nx: 0.3, ny: -1, c: [1090, 90], g: [925, 262, 1110, -60] },
  { pts: "500,262 925,262 925,655 500,655", nx: 0, ny: 0, c: [712, 450], g: [500, 262, 925, 655] },
];

function shade(lx: number, ly: number) {
  return facets.map((f) => {
    const dx = lx - f.c[0];
    const dy = ly - f.c[1];
    const d = Math.hypot(dx, dy) || 1;
    const facing = (f.nx * dx + f.ny * dy) / d;
    const near = Math.exp(-d / 900);
    return Math.max(0.02, Math.min(1, 0.36 + facing * 0.36 + near * 0.34));
  });
}

const rest = shade(1130, -160).map((v) => Number(v.toFixed(3)));

export function FoldedPaper() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = svg.current;
    const root = el?.parentElement;
    if (!el || !root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lit = Array.from(el.querySelectorAll<SVGPolygonElement>("[data-lit]"));
    let x = 1130;
    let y = -160;
    let target: [number, number] | null = null;
    let raf = 0;
    let last = 0;

    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      // With no cursor the light wanders slowly over the top right corner.
      const [tx, ty] = target ?? [1000 + Math.cos(t / 5200) * 420, -60 + Math.sin(t / 4100) * 200];
      const k = 1 - Math.exp(-dt * (target ? 3.2 : 0.9));
      x += (tx - x) * k;
      y += (ty - y) * k;
      const v = shade(x, y);
      for (let i = 0; i < lit.length; i++) lit[i].style.opacity = v[i].toFixed(3);
      raf = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = root.getBoundingClientRect();
      target = [((e.clientX - r.left) / r.width) * 1440, ((e.clientY - r.top) / r.height) * 900];
    };
    const leave = () => {
      target = null;
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(root);
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <svg
      ref={svg}
      className={s.paper}
      viewBox="0 0 1440 900"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        {facets.map((f, i) => (
          <linearGradient
            key={f.pts}
            id={`careers-crease-${i}`}
            gradientUnits="userSpaceOnUse"
            x1={f.g[0]}
            y1={f.g[1]}
            x2={f.g[2]}
            y2={f.g[3]}
          >
            <stop offset="0" className={s.creaseDark} />
            <stop offset="1" className={s.creaseClear} />
          </linearGradient>
        ))}
      </defs>
      {facets.map((f, i) => (
        <g key={f.pts}>
          <polygon points={f.pts} data-lit className={s.lit} style={{ opacity: rest[i] }} />
          <polygon points={f.pts} fill={`url(#careers-crease-${i})`} />
        </g>
      ))}
    </svg>
  );
}
