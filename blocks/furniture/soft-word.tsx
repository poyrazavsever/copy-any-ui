"use client";

import { type Ref, useEffect, useImperativeHandle, useRef } from "react";
import s from "./furniture.module.css";
import { glyphs } from "./glyphs";

export type SoftWordHandle = { thump: () => void };

const WORD = "plump";
const GAP = -22;
const letters = [...WORD].map((ch) => {
  const g = glyphs[ch];
  const ys = g.contours.flatMap((c) => c.filter((_, i) => i % 2 === 1));
  const xs = g.contours.flatMap((c) => c.filter((_, i) => i % 2 === 0));
  return {
    ...g,
    low: Math.min(...ys),
    high: Math.max(...ys),
    mid: (Math.min(...xs) + Math.max(...xs)) / 2,
  };
});
const rest = letters.reduce((n, l) => n + l.width + GAP, -GAP);
const TOP = Math.max(...letters.map((l) => l.high));
const PAD = 130;
const VIEW = [-PAD, -TOP - 90, rest + PAD * 2, TOP + 90 + 300] as const;

type Dent = { x: number; depth: number };

/** The word as stuffed letters: `q` flattens each one and its sides bulge; a dent sinks under the pointer. */
function outline(q: readonly number[], dent: Dent) {
  const widths = letters.map((l, i) => l.width * (1 + q[i] * 0.2) + GAP);
  let x0 = (rest - widths.reduce((a, b) => a + b, -GAP)) / 2;
  return letters.map((l, i) => {
    const s = q[i];
    const left = x0 + (widths[i] - GAP - l.width) / 2;
    x0 += widths[i];
    const point = (px: number, py: number) => {
      const v = (py - l.low) / (l.high - l.low);
      const belly = 4 * v * (1 - v);
      let x = l.mid + (px - l.mid) * (1 + s * (0.06 + 0.42 * belly)) + left;
      let y = py * (1 - s * (py > 0 ? 1 : 0.3));
      if (dent.depth) {
        const near = (x - dent.x) / 200;
        const sink = dent.depth * Math.exp(-near * near);
        y -= sink * 165 * Math.max(0, v) ** 1.6;
        x += near * sink * 46 * belly;
      }
      return `${x.toFixed(1)} ${(-y).toFixed(1)}`;
    };
    let d = "";
    for (const c of l.contours) {
      d += `M${point(c[0], c[1])}`;
      for (let k = 2; k < c.length; k += 4)
        d += `Q${point(c[k], c[k + 1])} ${point(c[k + 2], c[k + 3])}`;
      d += "Z";
    }
    return d;
  });
}

const flat = outline([0, 0, 0, 0, 0], { x: 0, depth: 0 });

export function SoftWord({ ref }: { ref: Ref<SoftWordHandle> }) {
  const svg = useRef<SVGSVGElement>(null);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const sim = useRef({
    q: [0, 0, 0, 0, 0],
    v: [0, 0, 0, 0, 0],
    due: [0, 0, 0, 0, 0],
    x: rest / 2,
    toX: rest / 2,
    depth: 0,
    dv: 0,
    press: 0,
    raf: 0,
    last: 0,
  });

  const run = useRef(() => {
    const m = sim.current;
    if (m.raf) return;
    m.last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(now - m.last, 32) / 1000 / 4;
      m.last = now;
      let busy = false;
      for (let i = 0; i < 5; i++) {
        if (m.due[i] && now >= m.due[i]) {
          m.v[i] += 8.4;
          m.due[i] = 0;
        }
        if (m.due[i]) busy = true;
      }
      for (let k = 0; k < 4; k++) {
        for (let i = 0; i < 5; i++) {
          const side = ((m.q[i - 1] ?? m.q[i]) + (m.q[i + 1] ?? m.q[i])) / 2;
          m.v[i] += (-210 * m.q[i] + 40 * (side - m.q[i]) - 11 * m.v[i]) * dt;
          m.q[i] = Math.min(0.56, m.q[i] + m.v[i] * dt);
        }
        m.dv += ((m.press - m.depth) * 190 - 15 * m.dv) * dt;
        m.depth += m.dv * dt;
        m.x += (m.toX - m.x) * (1 - Math.exp(-14 * dt));
      }
      for (let i = 0; i < 5; i++)
        if (Math.abs(m.q[i]) > 0.0015 || Math.abs(m.v[i]) > 0.01) busy = true;
      if (Math.abs(m.press - m.depth) > 0.003 || Math.abs(m.dv) > 0.01) busy = true;
      if (Math.abs(m.toX - m.x) > 1 && m.depth > 0.01) busy = true;
      const ds = outline(m.q, { x: m.x, depth: m.depth });
      for (let i = 0; i < 5; i++) paths.current[i]?.setAttribute("d", ds[i]);
      m.raf = busy ? requestAnimationFrame(step) : 0;
    };
    m.raf = requestAnimationFrame(step);
  });

  useImperativeHandle(ref, () => ({
    thump() {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const now = performance.now();
      sim.current.due = [96, 44, 1, 44, 96].map((d) => now + d);
      run.current();
    },
  }));

  useEffect(() => {
    const m = sim.current;
    const el = svg.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const at = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return ((e.clientX - r.left) / r.width) * VIEW[2] + VIEW[0];
    };
    const over = (e: PointerEvent) => {
      m.toX = at(e);
      if (m.depth < 0.05) m.x = m.toX;
      m.press = e.buttons ? 1.35 : 0.62;
      run.current();
    };
    const off = () => {
      m.press = 0;
      run.current();
    };
    const g = el.querySelector("g");
    g?.addEventListener("pointerdown", over);
    g?.addEventListener("pointermove", over);
    g?.addEventListener("pointerup", over);
    g?.addEventListener("pointerleave", off);
    g?.addEventListener("pointercancel", off);
    return () => {
      cancelAnimationFrame(m.raf);
      m.raf = 0;
      g?.removeEventListener("pointerdown", over);
      g?.removeEventListener("pointermove", over);
      g?.removeEventListener("pointerup", over);
      g?.removeEventListener("pointerleave", off);
      g?.removeEventListener("pointercancel", off);
    };
  }, []);

  return (
    <svg ref={svg} className={s.word} viewBox={VIEW.join(" ")} aria-hidden="true">
      <g>
        {/* one hit area, so the dent does not drop out in the gaps between letters */}
        <rect x={0} y={-TOP} width={rest} height={TOP + 60} fill="none" pointerEvents="all" />
        {flat.map((d, i) => (
          <path
            // biome-ignore lint/suspicious/noArrayIndexKey: five fixed letters, two of them the same
            key={i}
            d={d}
            ref={(el) => {
              paths.current[i] = el;
            }}
          />
        ))}
      </g>
      <text x={rest / 2} y={168} textAnchor="middle">
        furniture
      </text>
    </svg>
  );
}
