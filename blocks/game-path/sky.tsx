"use client";

import type { CSSProperties, MouseEvent } from "react";
import s from "./game-path.module.css";
import { chart, type Pair, type StarId } from "./stars";

const W = 160;
const H = 92;

/** A patch of night. With onPick its stars are buttons; a press anywhere takes the nearest one. */
export function Sky({
  field,
  lines,
  spin,
  picked = [],
  lit = [],
  wrong = [],
  named = [],
  joined = [],
  onPick,
}: {
  field: readonly StarId[];
  lines: readonly Pair[];
  spin?: number;
  picked?: readonly StarId[];
  lit?: readonly StarId[];
  wrong?: readonly StarId[];
  named?: readonly StarId[];
  /** A thread drawn through these stars, in order. */
  joined?: readonly StarId[];
  onPick?: (id: StarId) => void;
}) {
  const dots = chart(field, W, H, 13, spin);
  const at = new Map(dots.map((d) => [d.id, d]));
  // A name goes on the side its lines leave free.
  const below = (id: StarId, y: number) => {
    const near = [...lines, ...joined.slice(1).map((b, i) => [joined[i], b] as const)]
      .filter((p) => p.includes(id))
      .map((p) => at.get((p[0] === id ? p[1] : p[0]) as StarId)?.y ?? y);
    return near.reduce((sum, v) => sum + v - y, 0) < 0;
  };
  const place = (x: number, y: number) => {
    const v = y < H * 0.36 ? "upper" : y > H * 0.64 ? "lower" : "middle";
    const h = x < W * 0.36 ? "left" : x > W * 0.64 ? "right" : "centre";
    return `${v} ${h}`;
  };
  const nearest = (e: MouseEvent<HTMLDivElement>) => {
    if (!onPick || e.detail === 0) return;
    const box = e.currentTarget.getBoundingClientRect();
    let best: StarId | undefined;
    let gap = 48;
    for (const d of dots) {
      const far = Math.hypot(
        box.left + (d.x / W) * box.width - e.clientX,
        box.top + (d.y / H) * box.height - e.clientY,
      );
      if (far < gap) {
        gap = far;
        best = d.id;
      }
    }
    if (best) onPick(best);
  };

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents lint/a11y/noStaticElementInteractions: every star inside is a real button, this only makes near misses count
    <div className={s.sky} onClick={nearest}>
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {lines.map(([a, b]) => (
          <line
            key={a + b}
            x1={at.get(a)?.x}
            y1={at.get(a)?.y}
            x2={at.get(b)?.x}
            y2={at.get(b)?.y}
            className={s.skyLine}
          />
        ))}
        {joined.slice(1).map((id, i) => {
          const from = at.get(joined[i] as StarId);
          const to = at.get(id);
          return (
            <line
              key={id}
              x1={from?.x}
              y1={from?.y}
              x2={to?.x}
              y2={to?.y}
              pathLength={1}
              className={s.skyThread}
              style={{ "--i": i } as CSSProperties}
            />
          );
        })}
      </svg>
      {dots.map((d, i) => {
        const look = {
          left: `${(d.x / W) * 100}%`,
          top: `${(d.y / H) * 100}%`,
          "--r": d.r / 2.4,
          "--i": i,
        } as CSSProperties;
        const state = wrong.includes(d.id) ? "wrong" : lit.includes(d.id) ? "lit" : undefined;
        const step = picked.indexOf(d.id);
        const inner = (
          <>
            <span className={s.starDot} />
            {named.includes(d.id) && (
              <span
                className={s.starName}
                data-minor={(lit.length > 0 && !lit.includes(d.id)) || undefined}
                data-below={below(d.id, d.y) || undefined}
              >
                {d.name}
              </span>
            )}
          </>
        );
        return onPick ? (
          <button
            key={d.id}
            type="button"
            className={s.star}
            style={look}
            data-state={state}
            aria-pressed={step >= 0}
            aria-label={`Star ${i + 1}, ${place(d.x, d.y)}`}
            onClick={(e) => e.detail === 0 && onPick(d.id)}
          >
            {inner}
          </button>
        ) : (
          <span
            key={d.id}
            className={s.star}
            style={look}
            data-state={state}
            data-on={step >= 0 || undefined}
          >
            {inner}
          </span>
        );
      })}
    </div>
  );
}
