"use client";

import type { CSSProperties } from "react";
import { type PlayState, r2, useTween } from "./play-in-view";

/**
 * One bar split into what fills a disk. On entry each category grows out of its own left
 * edge, one after another. When sizes change (say, after a clean-up), the shrinking
 * segments close up and everything after them slides left to meet them, with the numbers
 * counting down alongside. Segments are full-width layers cut to size with `clip-path`, so
 * nothing is laid out again while they move.
 */
const css = `
@keyframes drape-storage-grow { from { clip-path: inset(0 calc(100% - var(--l)) 0 var(--l) round 4px); } }
@keyframes drape-storage-in { from { opacity: 0; transform: translateY(4px); } }
.drape-storage [data-seg] { transition: clip-path calc(var(--dui-duration-slow, 360ms) * 2) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)); }
.drape-storage[data-viz="pending"] [data-seg] { clip-path: inset(0 calc(100% - var(--l)) 0 var(--l) round 4px) !important; }
.drape-storage[data-viz="pending"] [data-row] { opacity: 0; }
.drape-storage[data-viz="play"] [data-seg] { animation: drape-storage-grow calc(var(--dui-duration-slow, 360ms) * 1.6) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)) var(--delay) both; }
.drape-storage[data-viz="play"] [data-row] { animation: drape-storage-in var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out) var(--delay) both; }
@media (prefers-reduced-motion: reduce) { .drape-storage * { animation: none !important; transition: none !important; } }
`;

export interface StorageItem {
  label: string;
  size: number;
  /** Any CSS colour. */
  color: string;
}

interface StorageBarProps {
  capacity: number;
  items: StorageItem[];
  state?: PlayState;
  unit?: string;
}

const fmt = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function Row({
  item,
  unit,
  delay,
  snap,
}: {
  item: StorageItem;
  unit: string;
  delay: number;
  snap: boolean;
}) {
  const n = useTween(snap ? 0 : item.size, { duration: 900, snap });
  return (
    <li
      data-row=""
      className="flex items-center gap-2 text-sm"
      style={{ "--delay": `${delay}ms` } as CSSProperties}
    >
      <span
        aria-hidden
        className="size-2.5 shrink-0 rounded-full"
        style={{ background: item.color }}
      />
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      <span className="tabular-nums text-muted-foreground">
        {fmt(n)} {unit}
      </span>
    </li>
  );
}

export function StorageBar({ capacity, items, state = "idle", unit = "GB" }: StorageBarProps) {
  const used = items.reduce((s, d) => s + d.size, 0);
  const shownUsed = useTween(state === "pending" ? 0 : used, {
    duration: 1200,
    snap: state === "pending",
  });
  let cum = 0;
  const segs = items.map((d, i) => {
    const l = r2((cum / capacity) * 100);
    cum += d.size;
    const r = r2(100 - (cum / capacity) * 100);
    return { ...d, l, r, delay: 120 + i * 90 };
  });

  return (
    <div className="drape-storage grid gap-5" data-viz={state}>
      <style href="drapeui-storage-bar" precedence="drapeui">
        {css}
      </style>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-heading text-2xl font-semibold tabular-nums">
          {fmt(shownUsed)} {unit}
          <span className="ml-1.5 text-sm font-normal text-muted-foreground">
            used of {capacity} {unit}
          </span>
        </p>
        <p className="text-sm text-muted-foreground tabular-nums">
          {fmt(capacity - shownUsed)} {unit} free
        </p>
      </div>
      <div
        role="img"
        aria-label={`${fmt(used)} of ${capacity} ${unit} used: ${items.map((d) => `${d.label} ${fmt(d.size)}`).join(", ")}`}
        className="relative h-9 overflow-hidden rounded-lg bg-muted"
      >
        {segs.map((s) => (
          <span
            key={s.label}
            data-seg=""
            className="absolute inset-0"
            style={
              {
                background: s.color,
                "--l": `${s.l}%`,
                "--delay": `${s.delay}ms`,
                clipPath: `inset(0 calc(${s.r}% + 1px) 0 calc(${s.l}% + 1px) round 4px)`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
        {segs.map((s) => (
          <Row
            key={s.label}
            item={s}
            unit={unit}
            delay={s.delay + 200}
            snap={state === "pending"}
          />
        ))}
      </ul>
    </div>
  );
}
