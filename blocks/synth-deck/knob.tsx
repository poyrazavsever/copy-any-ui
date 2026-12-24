"use client";

import { type CSSProperties, useRef } from "react";
import s from "./synth-deck.module.css";

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  start: number;
  text: string;
  look: "white" | "hot" | "black" | "grey";
  onTurn: (v: number) => void;
};

const TURN = 135;

export function Knob({ label, value, min, max, start, text, look, onTurn }: Props) {
  const drag = useRef<{ y: number; x: number; from: number } | null>(null);
  const span = max - min;
  const angle = ((value - min) / span) * TURN * 2 - TURN;
  const set = (v: number) => {
    let to = Math.round(Math.min(max, Math.max(min, v)));
    // Knobs that rest in the middle catch there.
    if (min < 0 && Math.abs(to) < 3 && drag.current) to = 0;
    if (to !== value) onTurn(to);
  };

  return (
    <div className={s.knob} data-look={look}>
      <div
        className={s.dial}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={text}
        style={{ "--turn": `${angle.toFixed(2)}deg` } as CSSProperties}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, from: value };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (d) set(d.from + ((d.y - e.clientY + (e.clientX - d.x)) / 190) * span);
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onDoubleClick={() => onTurn(start)}
        onKeyDown={(e) => {
          const big = span / 10;
          const by: Record<string, number> = {
            ArrowUp: 1,
            ArrowRight: 1,
            ArrowDown: -1,
            ArrowLeft: -1,
            PageUp: big,
            PageDown: -big,
            Home: -span,
            End: span,
          };
          if (!(e.key in by)) return;
          e.preventDefault();
          set(value + by[e.key]);
        }}
      >
        <span className={s.skirt}>
          <span className={s.top} />
        </span>
      </div>
      <p className={s.read}>
        <span>{label}</span>
        <b>{text}</b>
      </p>
    </div>
  );
}
