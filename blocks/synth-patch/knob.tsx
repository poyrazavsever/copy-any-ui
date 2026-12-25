"use client";

import { type CSSProperties, useRef } from "react";
import s from "./synth-patch.module.css";

type Props = {
  label: string;
  owner: string;
  value: number;
  min: number;
  max: number;
  text: string;
  big?: boolean;
  onTurn: (v: number) => void;
};

const TURN = 138;
const TICKS = Array.from({ length: 11 }, (_, i) => -TURN + (i * TURN * 2) / 10);

export function Knob({ label, owner, value, min, max, text, big, onTurn }: Props) {
  const drag = useRef<{ x: number; y: number; from: number } | null>(null);
  const span = max - min;
  const set = (v: number) => {
    const to = Math.round(Math.min(max, Math.max(min, v)));
    if (to !== value) onTurn(to);
  };
  const angle = ((value - min) / span) * TURN * 2 - TURN;
  return (
    <div className={s.knob} data-big={big || undefined}>
      <div
        className={s.dial}
        role="slider"
        tabIndex={0}
        aria-label={`${owner}, ${label}`}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={text}
        style={{ "--turn": `${angle.toFixed(1)}deg` } as CSSProperties}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, from: value };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (d) set(d.from + ((d.y - e.clientY + e.clientX - d.x) / 170) * span);
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onKeyDown={(e) => {
          const step = span > 30 ? 2 : 1;
          const by: Record<string, number> = {
            ArrowUp: step,
            ArrowRight: step,
            ArrowDown: -step,
            ArrowLeft: -step,
            PageUp: span / 5,
            PageDown: -span / 5,
            Home: -span,
            End: span,
          };
          if (!(e.key in by)) return;
          e.preventDefault();
          set(value + by[e.key]);
        }}
      >
        <svg viewBox="-50 -50 100 100" aria-hidden="true">
          {TICKS.map((t) => (
            <path key={t} d="M0 -48V-44" transform={`rotate(${t})`} />
          ))}
        </svg>
        <span className={s.cap}>
          <i />
        </span>
      </div>
      <p>
        <span>{label}</span>
        <b>{text}</b>
      </p>
    </div>
  );
}
