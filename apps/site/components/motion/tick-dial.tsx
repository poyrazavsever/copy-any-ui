"use client";

import { type CSSProperties, type ReactNode, useState } from "react";
import { type PlayState, r2 } from "./play-in-view";

/**
 * A score drawn as a ring of ticks over a 270° arc. When the value changes, the ticks light
 * one after another in the direction of travel and a marker rides the arc to the new end,
 * so going from 58 to 91 sweeps up and 91 to 66 sweeps back down. Every fifth tick is
 * longer, as a scale. While `state` is "pending" the dial sits empty and doesn't animate.
 * Only colour and opacity change; the marker turns with a transform.
 */
const css = `
.drape-dial line { transition: stroke var(--dui-duration-fast, 150ms) var(--dui-ease-out, ease-out), opacity var(--dui-duration-fast, 150ms) var(--dui-ease-out, ease-out);
  transition-delay: var(--d, 0ms); }
.drape-dial line[data-on] { stroke: var(--dial-tone, currentColor); opacity: 1; }
.drape-dial line:not([data-on]) { opacity: 0.16; }
.drape-dial .drape-dial-mark { transform-origin: 100px 100px;
  transition: transform var(--sweep, 600ms) cubic-bezier(0.33, 0, 0.25, 1), opacity var(--dui-duration-base, 200ms) ease-out; }
.drape-dial[data-viz="pending"] *, .drape-dial[data-snap] * { transition: none !important; }
.drape-dial[data-viz="pending"] .drape-dial-mark { opacity: 0; }
@media (prefers-reduced-motion: reduce) { .drape-dial * { transition: none !important; } }
`;

interface TickDialProps {
  value: number;
  max?: number;
  ticks?: number;
  state?: PlayState;
  /** Any CSS colour for the lit ticks. */
  tone?: string;
  /** What sits in the middle: the number and its label. */
  children?: ReactNode;
  /** Thicker ticks for small dials. */
  weight?: number;
  /** Turn off the sweep, e.g. for a row of mini dials that change together. */
  instant?: boolean;
  className?: string;
}

export function TickDial({
  value,
  max = 100,
  ticks = 60,
  state = "idle",
  tone = "var(--viz-1, currentColor)",
  children,
  weight = 2.4,
  instant = false,
  className = "",
}: TickDialProps) {
  const target = state === "pending" ? 0 : value;
  const active = Math.round((Math.min(Math.max(target, 0), max) / max) * ticks);
  // Remember where the last sweep ended, so the next one starts there.
  const [prev, setPrev] = useState(active);
  const [cur, setCur] = useState(active);
  if (active !== cur) {
    setPrev(cur);
    setCur(active);
  }
  const diff = Math.abs(active - prev);
  const step = diff ? Math.min(18, 760 / diff) : 0;
  const angleOf = (i: number) => 135 + (270 * i) / (ticks - 1);
  const markAngle = active > 0 ? angleOf(active - 1) : 135;

  const lines = Array.from({ length: ticks }, (_, i) => {
    const a = (angleOf(i) * Math.PI) / 180;
    const major = i % 5 === 0;
    const r1 = major ? 70 : 74;
    const r2_ = 86;
    let d = 0;
    if (active > prev && i >= prev && i < active) d = (i - prev) * step;
    if (active < prev && i >= active && i < prev) d = (prev - 1 - i) * step;
    return {
      i,
      on: i < active,
      d: Math.round(d),
      x1: r2(100 + r1 * Math.cos(a)),
      y1: r2(100 + r1 * Math.sin(a)),
      x2: r2(100 + r2_ * Math.cos(a)),
      y2: r2(100 + r2_ * Math.sin(a)),
    };
  });

  return (
    <div
      className={`drape-dial relative aspect-square w-full ${className}`}
      data-viz={state}
      data-snap={instant ? "" : undefined}
      style={
        { "--dial-tone": tone, "--sweep": `${Math.round(diff * step) + 120}ms` } as CSSProperties
      }
    >
      <style href="drapeui-tick-dial" precedence="drapeui">
        {css}
      </style>
      <svg viewBox="0 0 200 200" className="size-full" aria-hidden>
        {lines.map((t) => (
          <line
            key={t.i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke="currentColor"
            strokeWidth={weight}
            strokeLinecap="round"
            data-on={t.on ? "" : undefined}
            style={{ "--d": `${t.d}ms` } as CSSProperties}
          />
        ))}
        <g className="drape-dial-mark" style={{ transform: `rotate(${r2(markAngle)}deg)` }}>
          <circle cx={194} cy={100} r={weight * 1.6} fill="var(--dial-tone)" />
        </g>
      </svg>
      {children && (
        <div className="absolute inset-0 grid place-content-center text-center">{children}</div>
      )}
    </div>
  );
}
