"use client";

import { Pause, Play } from "lucide-react";
import { type CSSProperties, useEffect, useId, useLayoutEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { type PlayState, r2, useTween } from "./play-in-view";

/**
 * A ranked bar chart that steps through time. Each step, bars grow or shrink to the new
 * value and rows slide past each other into their new rank, so overtakes are visible. It
 * plays on its own when it scrolls in; Pause stops it, and the scrubber jumps to any step.
 * The scale is fixed across every step, so growth is honest. Rows move with `transform`,
 * bars are cut with `clip-path`.
 */
const css = `
.drape-race [data-row] { transition: transform var(--race-step, 900ms) cubic-bezier(0.65, 0, 0.35, 1); }
.drape-race [data-bar] { transition: clip-path var(--race-step, 900ms) cubic-bezier(0.4, 0, 0.2, 1); }
.drape-race[data-viz="pending"] * { transition: none !important; }
@media (prefers-reduced-motion: reduce) { .drape-race * { transition: none !important; } }
`;

export interface RaceSeries {
  name: string;
  /** Any CSS colour. */
  color: string;
}

interface BarRaceProps {
  series: RaceSeries[];
  /** One entry per step; `values` follow the order of `series`. */
  frames: { label: string; values: number[] }[];
  state?: PlayState;
  format?: (n: number) => string;
  /** Milliseconds per step. */
  step?: number;
  /** Height of one row in px. */
  rowHeight?: number;
}

function Value({ value, format }: { value: number; format: (n: number) => string }) {
  const n = useTween(value, { duration: 800 });
  return <>{format(n)}</>;
}

export function BarRace({
  series,
  frames,
  state = "idle",
  format = (n) => String(Math.round(n)),
  step = 1200,
  rowHeight = 38,
}: BarRaceProps) {
  const last = frames.length - 1;
  const [index, setIndex] = useState(last);
  const [playing, setPlaying] = useState(false);
  const scrubId = useId();

  // Pending: wait on the first step. Play: run from the start.
  useLayoutEffect(() => {
    if (state === "pending") {
      setIndex(0);
      setPlaying(false);
    } else if (state === "play") {
      setIndex(0);
      setPlaying(true);
    }
  }, [state]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setIndex((i) => Math.min(i + 1, last));
    }, step);
    return () => clearInterval(id);
  }, [playing, last, step]);

  useEffect(() => {
    if (index >= last) setPlaying(false);
  }, [index, last]);

  const frame = frames[state === "pending" ? 0 : index] ?? frames[last];
  const max = Math.max(...frames.flatMap((f) => f.values));
  const order = series
    .map((_, i) => i)
    .sort((a, b) => (frame?.values[b] ?? 0) - (frame?.values[a] ?? 0));
  const rank = new Map(order.map((s, r) => [s, r]));

  const toggle = () => {
    if (playing) setPlaying(false);
    else {
      if (index >= last) setIndex(0);
      setPlaying(true);
    }
  };

  return (
    <div
      className="drape-race grid gap-4"
      data-viz={state}
      style={{ "--race-step": `${Math.round(step * 0.75)}ms` } as CSSProperties}
    >
      <style href="drapeui-bar-race" precedence="drapeui">
        {css}
      </style>
      <div className="relative" style={{ height: series.length * rowHeight }}>
        <span
          aria-hidden
          className="pointer-events-none absolute right-0 bottom-0 font-heading text-5xl font-bold text-muted-foreground/25 tabular-nums sm:text-7xl"
        >
          {frame?.label}
        </span>
        {series.map((s, i) => {
          const v = frame?.values[i] ?? 0;
          const pct = r2((v / max) * 100);
          return (
            <div
              key={s.name}
              data-row=""
              className="absolute inset-x-0 top-0 grid grid-cols-[5.5rem_minmax(0,1fr)_3rem] items-center gap-2 sm:grid-cols-[7.5rem_minmax(0,1fr)_3.5rem]"
              style={{
                height: rowHeight,
                transform: `translateY(${(rank.get(i) ?? 0) * rowHeight}px)`,
              }}
            >
              <span className="truncate text-sm">{s.name}</span>
              <span className="relative h-6">
                <span
                  data-bar=""
                  className="absolute inset-0"
                  style={{
                    background: s.color,
                    clipPath: `inset(0 ${r2(100 - pct)}% 0 0 round 4px)`,
                  }}
                />
              </span>
              <span className="text-right text-sm tabular-nums text-muted-foreground">
                <Value value={v} format={format} />
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon-sm"
          onClick={toggle}
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
        </Button>
        <label htmlFor={scrubId} className="sr-only">
          Year
        </label>
        <input
          id={scrubId}
          type="range"
          min={0}
          max={last}
          step={1}
          value={index}
          aria-valuetext={frame?.label}
          onChange={(e) => {
            setPlaying(false);
            setIndex(Number(e.target.value));
          }}
          className="min-w-0 flex-1 accent-primary"
        />
        <span className="w-10 text-right text-sm tabular-nums">{frame?.label}</span>
      </div>
    </div>
  );
}
