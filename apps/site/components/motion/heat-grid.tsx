"use client";

import { type CSSProperties, type KeyboardEvent, useId, useState } from "react";
import type { PlayState } from "./play-in-view";

/**
 * A calendar heatmap: one square per day, a column per week, shaded in one hue from light
 * (a little) to dark (a lot). On entry the days fill in date order, week by week, like the
 * months passing. Point at a day, or focus the grid and use the arrow keys, for a tooltip
 * with its value and date. The legend shows what each shade means.
 */
const css = `
@keyframes drape-heat-in { from { opacity: 0; transform: scale(0.4); } }
.drape-heat[data-viz="pending"] [data-day] { opacity: 0; }
.drape-heat[data-viz="play"] [data-day] { animation: drape-heat-in var(--dui-duration-slow, 360ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)) var(--delay) both; }
.drape-heat [data-tip] { animation: drape-heat-tip var(--dui-duration-fast, 150ms) var(--dui-ease-out, ease-out); }
@keyframes drape-heat-tip { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .drape-heat * { animation: none !important; } }
`;

interface HeatGridProps {
  /** The first day, a Monday, as YYYY-MM-DD. */
  start: string;
  values: number[];
  state?: PlayState;
  /** Upper bounds of levels 1–3; anything above the last is level 4. Zero is level 0. */
  thresholds?: [number, number, number];
  /** Tooltip text for one day. */
  describe?: (value: number, date: string) => string;
  /** Names for the legend ends. */
  scale?: [string, string];
  label: string;
}

const DAYS = ["Mon", "", "Wed", "", "Fri", "", ""];
const LEVEL_BG = [
  "var(--color-muted)",
  "var(--viz-seq-1)",
  "var(--viz-seq-2)",
  "var(--viz-seq-3)",
  "var(--viz-seq-4)",
];

function dateOf(start: string, i: number) {
  const d = new Date(`${start}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + i);
  return d;
}

export function HeatGrid({
  start,
  values,
  state = "idle",
  thresholds = [1, 3, 5],
  describe = (v, d) => `${v} · ${d}`,
  scale = ["Less", "More"],
  label,
}: HeatGridProps) {
  const [active, setActive] = useState<number | null>(null);
  const tipId = useId();
  const weeks = Math.ceil(values.length / 7);
  const level = (v: number) =>
    v <= 0 ? 0 : v <= thresholds[0] ? 1 : v <= thresholds[1] ? 2 : v <= thresholds[2] ? 3 : 4;
  const longDate = (i: number) =>
    dateOf(start, i).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });

  // A month label over the first week that starts in that month.
  const months: { col: number; name: string }[] = [];
  for (let w = 0; w < weeks; w++) {
    const d = dateOf(start, w * 7);
    if (w === 0 || d.getUTCDate() <= 7) {
      months.push({
        col: w,
        name: d.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }),
      });
    }
  }

  const move = (e: KeyboardEvent) => {
    const delta = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 }[e.key];
    if (delta === undefined) {
      if (e.key === "Escape") setActive(null);
      return;
    }
    e.preventDefault();
    setActive((a) => {
      const next = (a ?? 0) + (a === null ? 0 : delta);
      return Math.min(Math.max(next, 0), values.length - 1);
    });
  };

  const col = active === null ? 0 : Math.floor(active / 7);
  const row = active === null ? 0 : active % 7;
  const tipX = col < 4 ? "0%" : col > weeks - 5 ? "-100%" : "-50%";

  return (
    <div className="drape-heat grid gap-3" data-viz={state}>
      <style href="drapeui-heat-grid" precedence="drapeui">
        {css}
      </style>
      <div className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-1.5">
        <span />
        <div className="relative h-5 text-xs text-muted-foreground" aria-hidden>
          {months.map((m) => (
            <span
              key={m.name}
              className="absolute top-0"
              style={{ left: `${(m.col / weeks) * 100}%` }}
            >
              {m.name}
            </span>
          ))}
        </div>
        <div
          className="grid grid-rows-7 gap-[3px] text-[10px] leading-none text-muted-foreground"
          aria-hidden
        >
          {DAYS.map((d, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed weekday rows
            <span key={i} className="flex items-center">
              {d}
            </span>
          ))}
        </div>
        <div
          role="listbox"
          aria-label={`${label}. Use the arrow keys to read each day.`}
          aria-activedescendant={active === null ? undefined : `${tipId}-${active}`}
          tabIndex={0}
          onKeyDown={move}
          onFocus={() => setActive((a) => a ?? values.length - 1)}
          onBlur={() => setActive(null)}
          onPointerLeave={() => setActive(null)}
          className="relative grid grid-flow-col grid-rows-7 gap-[3px] rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card"
          style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}
        >
          {values.map((v, i) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: one square per day, in date order
              key={i}
              id={`${tipId}-${i}`}
              role="option"
              tabIndex={-1}
              aria-selected={active === i}
              aria-label={describe(v, longDate(i))}
              data-day=""
              onPointerEnter={() => setActive(i)}
              className={`aspect-square rounded-[2px] ${active === i ? "ring-2 ring-foreground" : ""}`}
              style={
                {
                  background: LEVEL_BG[level(v)],
                  "--delay": `${Math.floor(i / 7) * 34 + (i % 7) * 8}ms`,
                } as CSSProperties
              }
            />
          ))}
          {active !== null && (
            <span
              key={active}
              aria-hidden
              data-tip=""
              className="pointer-events-none absolute z-10 rounded-md border bg-popover px-2 py-1 text-xs whitespace-nowrap text-popover-foreground shadow-md"
              style={{
                left: `${((col + (tipX === "-50%" ? 0.5 : tipX === "0%" ? 0 : 1)) / weeks) * 100}%`,
                top: `${(row / 7) * 100}%`,
                transform: `translate(${tipX}, calc(-100% - 6px))`,
              }}
            >
              {describe(values[active] ?? 0, longDate(active))}
            </span>
          )}
        </div>
      </div>
      <div
        className="flex items-center justify-end gap-1.5 text-xs text-muted-foreground"
        aria-hidden
      >
        {scale[0]}
        {LEVEL_BG.map((bg) => (
          <span key={bg} className="size-3 rounded-[2px]" style={{ background: bg }} />
        ))}
        {scale[1]}
      </div>
    </div>
  );
}
