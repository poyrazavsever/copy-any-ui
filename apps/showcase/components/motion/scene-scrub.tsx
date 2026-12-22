import type { CSSProperties, ReactNode } from "react";

/**
 * A drawn scene that moves between the stops you give it: dawn to night, raw to done, empty to
 * full. Each stop sets the same CSS variables; the drawing uses them for its colours, positions
 * and light. `at` runs from 0 to 1. Drive it with the scroll position: wrap it in PinScrub.
 */

export interface SceneStop {
  /** Given to `children`, e.g. "Sunset". */
  name: string;
  /** The same variable names in every stop. Numbers (with or without a unit) or colours. */
  vars: Record<string, string | number>;
}

const NUMBER = /^(-?\d*\.?\d+)([a-z%]*)$/i;

function mix(a: string | number, b: string | number, t: number) {
  const from = NUMBER.exec(String(a));
  const to = NUMBER.exec(String(b));
  if (from && to) {
    const n = Number(from[1]) + (Number(to[1]) - Number(from[1])) * t;
    return `${Math.round(n * 1000) / 1000}${to[2] || from[2]}`;
  }
  return `color-mix(in oklab, ${b} ${Math.round(t * 1000) / 10}%, ${a})`;
}

interface SceneScrubProps {
  /** At least two, in order. */
  stops: SceneStop[];
  /** 0 is the first stop, 1 the last. */
  at: number;
  /** The drawing and its words, given the index and name of the nearest stop. */
  children: (stop: { index: number; name: string }) => ReactNode;
  className?: string;
}

export function SceneScrub({ stops, at, children, className = "" }: SceneScrubProps) {
  const place = Math.min(1, Math.max(0, at)) * (stops.length - 1);
  const i = Math.min(Math.floor(place), Math.max(0, stops.length - 2));
  const from = stops[i];
  const to = stops[i + 1] ?? from;
  const index = Math.round(place);
  const vars: Record<string, string> = {};
  for (const key of Object.keys(from?.vars ?? {})) {
    const a = from?.vars[key] ?? 0;
    vars[key] = mix(a, to?.vars[key] ?? a, place - i);
  }
  return (
    <div className={className} style={vars as CSSProperties}>
      {children({ index, name: stops[index]?.name ?? "" })}
    </div>
  );
}
