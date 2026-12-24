"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import s from "./dash-training.module.css";
import type { Exercise } from "./data";

const W = 60;
const R = W / Math.sqrt(3);
const ROWS = 4;
const POP = 85;

/** A hexagon with rounded corners around 0,0. */
function hexagon(r: number, round: number) {
  const corner = (i: number) => {
    const a = ((i % 6) * Math.PI) / 3 - Math.PI / 2;
    return [Math.cos(a) * r, Math.sin(a) * r];
  };
  const mix = (a: number[], b: number[], t: number) =>
    a.map((v, i) => (v + (b[i] - v) * t).toFixed(2)).join(" ");
  const t = round / r;
  return `${Array.from({ length: 6 }, (_, i) => {
    const [a, b, c] = [corner(i + 5), corner(i), corner(i + 1)];
    return `${i ? "L" : "M"}${mix(b, a, t)}Q${mix(b, b, 0)} ${mix(b, c, t)}`;
  }).join("")}Z`;
}
const line = hexagon(R - 2.2, 7);
const full = hexagon(R - 1.4, 7);

/** Cells fill up from the left; the offsets make the right edge ragged. */
const slots = Array.from({ length: 12 * ROWS }, (_, i) => {
  const [col, row] = [Math.floor(i / ROWS), i % ROWS];
  return {
    x: W / 2 + col * W + (row % 2) * (W / 2),
    y: R + row * R * 1.5,
    order: col + [0.9, -0.8, 0.4, -0.3][row],
  };
}).sort((a, b) => a.order - b.order);

type Props = { list: Exercise[]; done: string[]; hot: string | null };

export function Honeycomb({ list, done, hot }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const was = useRef(done);
  const cells = list.flatMap((e) =>
    Array.from({ length: e.sets }, (_, i) => ({ id: e.id, i, last: e.sets - 1 - i })),
  );
  const cols = Math.max(6, ...slots.slice(0, cells.length).map((c) => Math.ceil(c.x / W)));

  // A filling cell pushes its neighbours away for a moment.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only a new tick makes a wave
  useEffect(() => {
    const fresh = done.filter((id) => !was.current.includes(id));
    was.current = done;
    if (!svg.current || fresh.length !== 1) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nodes = [...svg.current.querySelectorAll<SVGGElement>("[data-cell]")];
    cells.forEach((c, k) => {
      if (c.id !== fresh[0]) return;
      nodes.forEach((node, n) => {
        const [dx, dy] = [slots[n].x - slots[k].x, slots[n].y - slots[k].y];
        const d = Math.hypot(dx, dy);
        if (!d || d > W * 1.2) return;
        const away = `translate(${(dx / d) * 5}px, ${(dy / d) * 5}px)`;
        node.animate(
          [{ transform: "none" }, { transform: away, offset: 0.3 }, { transform: "none" }],
          { duration: 520, delay: c.i * POP + 50, easing: "ease-out", composite: "add" },
        );
      });
    });
  }, [done]);

  const total = cells.length;
  const count = cells.filter((c) => done.includes(c.id)).length;
  return (
    <svg
      ref={svg}
      className={s.comb}
      viewBox={`0 0 ${(cols + 0.5) * W} ${R * (1.5 * ROWS + 0.5)}`}
      preserveAspectRatio="xMinYMax"
      role="img"
      aria-label={`${count} of ${total} sets done`}
    >
      {cells.map((c, k) => (
        // The slot is the identity: the same cells stay when the day changes.
        <g key={`${slots[k].x}-${slots[k].y}`} transform={`translate(${slots[k].x} ${slots[k].y})`}>
          <g
            data-cell
            className={s.cell}
            data-done={done.includes(c.id) || undefined}
            data-hot={hot === c.id || undefined}
            style={{ "--in": `${c.i * POP}ms`, "--out": `${c.last * 45}ms` } as CSSProperties}
          >
            <path d={line} />
            <path d={full} />
          </g>
        </g>
      ))}
    </svg>
  );
}
