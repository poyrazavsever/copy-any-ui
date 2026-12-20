"use client";

import { type CSSProperties, useState } from "react";
import { type PlayState, r2 } from "./play-in-view";

/**
 * A donut whose segments draw one after another around the ring, each taking time in
 * proportion to its share, so the whole ring reads as one continuous stroke. Point at a
 * segment or its legend row (or focus the row) and the others fade back while the middle
 * shows that slice's value and share. Segments are separated by a thin gap; the legend
 * names every slice with its number, so colour is never the only cue.
 */
const css = `
@keyframes drape-donut-draw { from { stroke-dasharray: 0 1000; } }
@keyframes drape-donut-in { from { opacity: 0; transform: translateY(4px); } }
.drape-donut circle[data-seg], .drape-donut [data-row] { transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
.drape-donut[data-active] circle[data-seg]:not([data-on]), .drape-donut[data-active] [data-row]:not([data-on]) { opacity: 0.22; }
.drape-donut[data-viz="pending"] circle[data-seg] { stroke-dasharray: 0 1000; }
.drape-donut[data-viz="pending"] [data-row], .drape-donut[data-viz="pending"] [data-center] { opacity: 0; }
.drape-donut[data-viz="play"] circle[data-seg] { animation: drape-donut-draw var(--dur) linear var(--delay) both; }
.drape-donut[data-viz="play"] [data-row] { animation: drape-donut-in var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out) var(--delay) both; }
.drape-donut[data-viz="play"] [data-center] { animation: drape-donut-in var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out) 300ms both; }
.drape-donut [data-center] > * { animation: drape-donut-in var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
@media (prefers-reduced-motion: reduce) { .drape-donut * { animation: none !important; } }
`;

export interface DonutSegment {
  label: string;
  value: number;
  /** Any CSS colour. */
  color: string;
}

interface DonutChartProps {
  segments: DonutSegment[];
  state?: PlayState;
  /** How the values print, e.g. (n) => `${n}h`. */
  format?: (n: number) => string;
  /** The middle when nothing is pointed at, e.g. "Total". */
  totalLabel?: string;
  /** Length of the whole draw in ms. */
  duration?: number;
}

const R = 80;
const C = 2 * Math.PI * R;
const GAP = 2.4;

export function DonutChart({
  segments,
  state = "idle",
  format = String,
  totalLabel = "Total",
  duration = 1100,
}: DonutChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const total = segments.reduce((s, d) => s + d.value, 0);
  let cum = 0;
  const arcs = segments.map((d) => {
    const frac = d.value / total;
    const start = cum;
    cum += frac;
    return {
      ...d,
      frac,
      dash: r2(Math.max(frac * C - GAP, 0.5)),
      offset: r2(-start * C),
      delay: Math.round(start * duration),
      dur: Math.max(Math.round(frac * duration), 80),
    };
  });
  const shown = active === null ? null : arcs[active];
  const pct = (f: number) => `${Math.round(f * 100)}%`;

  return (
    <div
      className="drape-donut grid items-center gap-6 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]"
      data-viz={state}
      data-active={active === null ? undefined : ""}
      onPointerLeave={() => setActive(null)}
    >
      <style href="drapeui-donut-chart" precedence="drapeui">
        {css}
      </style>
      <div className="relative mx-auto aspect-square w-full max-w-60">
        <svg viewBox="0 0 200 200" className="size-full -rotate-90" aria-hidden>
          <circle
            cx={100}
            cy={100}
            r={R}
            fill="none"
            stroke="currentColor"
            strokeWidth={22}
            className="text-muted/60"
          />
          {arcs.map((a, i) => (
            <circle
              key={a.label}
              data-seg=""
              data-on={active === i ? "" : undefined}
              cx={100}
              cy={100}
              r={R}
              fill="none"
              stroke={a.color}
              strokeWidth={active === i ? 26 : 22}
              strokeDasharray={`${a.dash} ${r2(C)}`}
              strokeDashoffset={a.offset}
              style={
                {
                  "--delay": `${a.delay}ms`,
                  "--dur": `${a.dur}ms`,
                  transition: "stroke-width 200ms ease-out, opacity 200ms ease-out",
                } as CSSProperties
              }
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
            />
          ))}
        </svg>
        <div
          data-center=""
          className="pointer-events-none absolute inset-0 grid place-content-center text-center"
        >
          <div key={shown?.label ?? "total"} className="grid gap-0.5">
            <span className="text-xs text-muted-foreground">{shown?.label ?? totalLabel}</span>
            <span className="font-heading text-3xl font-semibold tabular-nums">
              {format(shown?.value ?? total)}
            </span>
            <span className="text-xs text-muted-foreground tabular-nums">
              {shown ? `${pct(shown.frac)} of ${format(total)}` : `${segments.length} categories`}
            </span>
          </div>
        </div>
      </div>
      <ul className="grid min-w-0 gap-1">
        {arcs.map((a, i) => (
          <li
            key={a.label}
            data-row=""
            data-on={active === i ? "" : undefined}
            style={{ "--delay": `${a.delay + 200}ms` } as CSSProperties}
          >
            <button
              type="button"
              aria-pressed={active === i}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              onClick={() => setActive(active === i ? null : i)}
              className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto_3rem] items-center gap-3 rounded-md px-2 py-1.5 text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span aria-hidden className="size-2.5 rounded-sm" style={{ background: a.color }} />
              <span className="truncate">{a.label}</span>
              <span className="tabular-nums">{format(a.value)}</span>
              <span className="text-right text-muted-foreground tabular-nums">{pct(a.frac)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
