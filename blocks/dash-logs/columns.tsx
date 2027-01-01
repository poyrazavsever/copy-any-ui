"use client";

import { type KeyboardEvent, type PointerEvent, useRef } from "react";
import s from "./dash-logs.module.css";
import { type Call, clock, failed, fits, minuteOf, WINDOW } from "./data";
import { FIRST_NEW } from "./stream";

export type Span = [number, number];
const ROWS = 12.4;

type Props = {
  calls: Call[];
  words: string;
  /** First minute of the hour on screen. */
  from: number;
  span: Span | null;
  open: number | null;
  onSpan: (span: Span | null) => void;
};

export function Columns({ calls, words, from, span, open, onSpan }: Props) {
  const area = useRef<HTMLDivElement>(null);
  const anchor = useRef<number | null>(null);
  const to = from + WINDOW - 1;
  const [a, b] = span ?? [from, to];

  const byMinute = new Map<number, Call[]>();
  for (const c of calls) {
    const m = minuteOf(c);
    byMinute.set(m, [...(byMinute.get(m) ?? []), c]);
  }

  const at = (e: PointerEvent) => {
    const r = area.current?.getBoundingClientRect();
    if (!r) return from;
    const n = Math.floor(((e.clientX - r.left) / r.width) * WINDOW);
    return from + Math.max(0, Math.min(WINDOW - 1, n));
  };
  const drag = (e: PointerEvent) => {
    if (anchor.current === null) return;
    const m = at(e);
    onSpan([Math.min(anchor.current, m), Math.max(anchor.current, m)]);
  };
  const keys = (end: 0 | 1) => (e: KeyboardEvent) => {
    const step = {
      ArrowLeft: -1,
      ArrowDown: -1,
      ArrowRight: 1,
      ArrowUp: 1,
      PageUp: 10,
      PageDown: -10,
    }[e.key];
    let next = (end ? b : a) + (step ?? 0);
    if (e.key === "Home") next = from;
    else if (e.key === "End") next = to;
    else if (e.key === "Escape") return onSpan(null);
    else if (!step) return;
    e.preventDefault();
    if (end) onSpan([a, Math.max(a, Math.min(to, next))]);
    else onSpan([Math.min(b, Math.max(from, next)), b]);
  };
  const handle = (end: 0 | 1) => (
    <button
      type="button"
      role="slider"
      className={s.handle}
      aria-label={end ? "End of the span" : "Start of the span"}
      aria-valuemin={end ? a : from}
      aria-valuemax={end ? to : b}
      aria-valuenow={end ? b : a}
      aria-valuetext={clock((end ? b : a) * 60)}
      style={{ left: `${((end ? b + 1 : a) - from) * (100 / WINDOW)}%` }}
      onKeyDown={keys(end)}
      onPointerDown={(e) => {
        e.stopPropagation();
        anchor.current = end ? a : b;
        area.current?.setPointerCapture(e.pointerId);
      }}
    />
  );

  return (
    <div className={s.hour}>
      <div
        ref={area}
        className={s.area}
        data-span={span !== null}
        onPointerDown={(e) => {
          if (e.button) return;
          anchor.current = at(e);
          area.current?.setPointerCapture(e.pointerId);
          drag(e);
        }}
        onPointerMove={drag}
        onPointerUp={() => {
          anchor.current = null;
        }}
        onPointerCancel={() => {
          anchor.current = null;
        }}
      >
        <div
          className={s.band}
          style={{
            left: `${(a - from) * (100 / WINDOW)}%`,
            right: `${(to - b) * (100 / WINDOW)}%`,
          }}
        />
        <svg
          viewBox={`0 0 ${WINDOW} ${ROWS}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={`${calls.length} calls between ${clock(from * 60)} and ${clock(to * 60)}, ${calls.filter(failed).length} of them failed`}
        >
          {[...byMinute].map(([m, list]) => (
            <g
              key={m}
              className={s.column}
              data-out={m < a || m > b}
              style={{ transform: `translateX(${m - from}px)` }}
            >
              {list.map((c, i) => (
                <rect
                  key={c.id}
                  x={0.11}
                  y={ROWS - i - 0.86}
                  width={0.78}
                  height={0.78}
                  data-bad={failed(c)}
                  data-open={c.id === open}
                  data-off={!fits(c, words)}
                  className={c.id >= FIRST_NEW ? s.fresh : undefined}
                />
              ))}
            </g>
          ))}
        </svg>
        {handle(0)}
        {handle(1)}
      </div>
      <div className={s.axis} aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => (Math.ceil(from / 10) + i) * 10)
          .filter((m) => m - from >= 1 && m - from <= WINDOW - 3)
          .map((m) => (
            <span key={m} style={{ left: `${((m - from + 0.5) * 100) / WINDOW}%` }}>
              {clock(m * 60)}
            </span>
          ))}
      </div>
    </div>
  );
}
