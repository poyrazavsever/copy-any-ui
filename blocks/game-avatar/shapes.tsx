import type { ReactNode } from "react";

/* Drawing helpers shared by the hero, the gear, the league portraits and the forest. */

export const r1 = (n: number) => Math.round(n * 10) / 10;

type FormProps = {
  d: string;
  fill: string;
  /** Strength of the highlight, the shade and the lamp light on this shape. */
  top?: number;
  low?: number;
  side?: number;
};

/** One soft, rounded shape: flat colour, light from above, shade below, lamp light from the side. */
export function Form({ d, fill, top = 1, low = 1, side = 1 }: FormProps) {
  return (
    <g>
      <path d={d} fill={fill} />
      {top > 0 && <path d={d} fill="url(#ga-top)" opacity={top} />}
      {low > 0 && <path d={d} fill="url(#ga-low)" opacity={low} />}
      {side > 0 && <path d={d} fill="url(#ga-side)" opacity={side} />}
    </g>
  );
}

/** The gradients every Form uses. Rendered once a page. */
export function ShapeDefs({ className }: { className: string }) {
  return (
    <svg className={className} width="0" height="0" aria-hidden="true">
      <defs>
        <radialGradient id="ga-top" cx="0.42" cy="0.06" r="0.8">
          <stop offset="0" stopColor="#fff6dc" stopOpacity="0.42" />
          <stop offset="0.5" stopColor="#fff6dc" stopOpacity="0.1" />
          <stop offset="1" stopColor="#fff6dc" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ga-low" x1="0.66" y1="0.3" x2="0.3" y2="1">
          <stop offset="0" stopColor="#1a1440" stopOpacity="0" />
          <stop offset="0.55" stopColor="#1a1440" stopOpacity="0.16" />
          <stop offset="1" stopColor="#141038" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id="ga-side" x1="0.66" y1="0.55" x2="1" y2="0.4">
          <stop offset="0" stopColor="var(--lamp)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--lamp)" stopOpacity="0.6" />
        </linearGradient>
        <radialGradient id="ga-ao">
          <stop offset="0" stopColor="#120c2c" stopOpacity="0.6" />
          <stop offset="0.6" stopColor="#120c2c" stopOpacity="0.28" />
          <stop offset="1" stopColor="#120c2c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ga-glow">
          <stop offset="0" stopColor="var(--lamp)" stopOpacity="0.95" />
          <stop offset="0.25" stopColor="var(--lamp)" stopOpacity="0.42" />
          <stop offset="0.6" stopColor="var(--lamp)" stopOpacity="0.1" />
          <stop offset="1" stopColor="var(--lamp)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ga-blush">
          <stop offset="0" stopColor="#f2644a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#f2644a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ga-iris" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d1014" />
          <stop offset="0.5" stopColor="#3b1c16" />
          <stop offset="1" stopColor="#b9622a" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Mirrors a drawing around a vertical line. */
export function Mirror({ x = 0, children }: { x?: number; children: ReactNode }) {
  return <g transform={`translate(${x * 2} 0) scale(-1 1)`}>{children}</g>;
}

export type Point = [number, number];

/** A tapered stroke along a cubic curve: trunks, branches, roots, stems, moss. */
export function limb(a: Point, b: Point, c: Point, d: Point, from: number, to: number) {
  const steps = 10;
  const left: Point[] = [];
  const right: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    const at = (k: 0 | 1) =>
      u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
    const slope = (k: 0 | 1) =>
      3 * u * u * (b[k] - a[k]) + 6 * u * t * (c[k] - b[k]) + 3 * t * t * (d[k] - c[k]);
    const dx = slope(0);
    const dy = slope(1);
    const len = Math.hypot(dx, dy) || 1;
    const w = (from + (to - from) * t) / 2;
    left.push([at(0) - (dy / len) * w, at(1) + (dx / len) * w]);
    right.unshift([at(0) + (dy / len) * w, at(1) - (dx / len) * w]);
  }
  return `${smooth(left)}L${smooth(right).slice(1)}Z`;
}

/** A smooth open curve through points. */
export function smooth(p: Point[]) {
  let d = `M${r1(p[0][0])} ${r1(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] ?? p2;
    d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d;
}

/** A pointed leaf that starts at x, y and grows in the direction of the angle (degrees, 0 is up). */
export function leaf(x: number, y: number, angle: number, length: number, width: number) {
  const a = (angle * Math.PI) / 180;
  const at = (side: number, along: number) =>
    `${r1(x + Math.cos(a) * side + Math.sin(a) * along)} ${r1(y + Math.sin(a) * side - Math.cos(a) * along)}`;
  return `M${at(0, 0)}C${at(-width * 0.62, length * 0.22)} ${at(-width * 0.5, length * 0.68)} ${at(0, length)}C${at(width * 0.5, length * 0.68)} ${at(width * 0.62, length * 0.22)} ${at(0, 0)}Z`;
}

/** Small seeded random source, so drawings come out the same every time. */
export function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
