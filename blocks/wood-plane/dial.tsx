"use client";

import { type KeyboardEvent, type PointerEvent, useRef } from "react";
import s from "./wood-plane.module.css";

const SWEEP = 270;

export const millimetres = (t: number) => (0.02 + 0.18 * t * t).toFixed(2);

const likeWhat = (t: number) =>
  t < 0.34
    ? "thin as tissue"
    : t < 0.62
      ? "like newsprint"
      : t < 0.84
        ? "like wallpaper"
        : "like a postcard";

const ticks = Array.from({ length: 28 }, (_, i) => -SWEEP / 2 + (i * SWEEP) / 27);

/** The brass wheel that sets how deep the blade bites. Drag it round, or use the arrow keys. */
export function Dial({ value, onChange }: { value: number; onChange: (t: number) => void }) {
  const last = useRef<number | null>(null);
  const raw = useRef(value);
  const angle = (e: PointerEvent<HTMLElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    return (
      (Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180) /
      Math.PI
    );
  };
  const set = (t: number) => onChange(Math.min(1, Math.max(0, t)));
  const keys = (e: KeyboardEvent) => {
    const to: Record<string, number> = {
      ArrowRight: value + 0.05,
      ArrowUp: value + 0.05,
      ArrowLeft: value - 0.05,
      ArrowDown: value - 0.05,
      Home: 0,
      End: 1,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    set(to[e.key]);
  };
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Thickness of the shaving"
      aria-valuemin={0.02}
      aria-valuemax={0.2}
      aria-valuenow={Number(millimetres(value))}
      aria-valuetext={`${millimetres(value)} millimetres, ${likeWhat(value)}`}
      className={s.dial}
      onKeyDown={keys}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        last.current = angle(e);
        raw.current = value;
      }}
      onPointerMove={(e) => {
        if (last.current === null) return;
        const a = angle(e);
        const d = ((a - last.current + 540) % 360) - 180;
        last.current = a;
        raw.current = Math.min(1.1, Math.max(-0.1, raw.current + d / SWEEP));
        set(raw.current);
      }}
      onPointerUp={() => {
        last.current = null;
      }}
      onPointerCancel={() => {
        last.current = null;
      }}
    >
      <svg viewBox="-50 -50 100 100" aria-hidden="true">
        {ticks.map((a, i) => (
          <line
            key={a}
            x1="0"
            x2="0"
            y1="-48"
            y2={i % 9 === 0 ? -41 : -44}
            transform={`rotate(${a})`}
            className={i / 27 <= value + 0.001 ? s.tickOn : s.tick}
          />
        ))}
      </svg>
      <span className={s.wheel}>
        <span style={{ transform: `rotate(${(value - 0.5) * SWEEP}deg)` }} />
      </span>
    </div>
  );
}
