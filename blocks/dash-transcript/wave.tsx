"use client";

import { type KeyboardEvent, type PointerEvent, useRef } from "react";
import s from "./dash-transcript.module.css";
import { type Cuts, clock, firstNames, full, strokes, words } from "./data";
import { type Choice, inside } from "./text";

const paths = words.map(strokes);
type Props = {
  cuts: Cuts;
  start: number[];
  total: number;
  time: number;
  choice: Choice | null;
  onSeek: (t: number) => void;
};

/** Two rows, one for each voice. A cut word shrinks and the rest moves up to it. */
export function Wave({ cuts, start, total, time, choice, onSeek }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const seek = (e: PointerEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (r) onSeek(Math.min(total - 0.05, ((e.clientX - r.left) / r.width) * full.total));
  };
  const keys = (e: KeyboardEvent) => {
    const by = {
      ArrowRight: 2,
      ArrowUp: 2,
      ArrowLeft: -2,
      ArrowDown: -2,
      PageUp: 15,
      PageDown: -15,
    }[e.key];
    if (!by) return;
    e.preventDefault();
    onSeek(Math.max(0, Math.min(total - 0.05, time + by)));
  };
  return (
    <div
      ref={box}
      className={s.wave}
      role="slider"
      tabIndex={0}
      aria-label="Play head"
      aria-valuemin={0}
      aria-valuemax={Math.round(total)}
      aria-valuenow={Math.round(time)}
      aria-valuetext={`${clock(time)} of ${clock(total)}`}
      onKeyDown={keys}
      onPointerDown={(e) => {
        if (e.button) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        seek(e);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && seek(e)}
    >
      <svg viewBox={`0 0 ${full.total} 84`} preserveAspectRatio="none" aria-hidden="true">
        {firstNames.map((name, row) => (
          <line key={name} x1={0} x2={full.total} y1={row * 44 + 20} y2={row * 44 + 20} />
        ))}
        {words.map((w) => {
          const gone = cuts.cut.has(w.id);
          return (
            <path
              key={w.id}
              d={paths[w.id]}
              data-speaker={w.speaker}
              data-chosen={inside(choice, w.id)}
              data-past={start[w.id] < time}
              style={{
                transform: `translate(${start[w.id].toFixed(2)}px, ${w.speaker * 44}px) scaleX(${gone ? 0 : 1})`,
                opacity: gone ? 0 : 1,
              }}
            />
          );
        })}
      </svg>
      <i className={s.rest} style={{ transform: `scaleX(${1 - total / full.total})` }} />
      <i className={s.playhead} style={{ left: `${(time / full.total) * 100}%` }} />
    </div>
  );
}
