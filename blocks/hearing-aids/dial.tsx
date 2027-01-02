"use client";

import { Minus, Plus } from "lucide-react";
import { type KeyboardEvent, type PointerEvent, useRef } from "react";
import s from "./hearing-aids.module.css";

const MAX = 10;
const SWEEP = 270;
const TICKS = Array.from({ length: MAX + 1 }, (_, i) => i);
const clamp = (n: number) => Math.min(MAX, Math.max(0, n));

/** Degrees clockwise from the top, -180 to 180. */
function angleAt(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  const x = e.clientX - r.left - r.width / 2;
  const y = e.clientY - r.top - r.height / 2;
  return (Math.atan2(x, -y) * 180) / Math.PI;
}

export function Dial({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (value: number) => void;
  label: string;
}) {
  const grip = useRef<{ angle: number; value: number } | null>(null);
  const step = Math.round(value);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    grip.current = { angle: angleAt(e), value };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!grip.current) return;
    const angle = angleAt(e);
    let turn = angle - grip.current.angle;
    if (turn > 180) turn -= 360;
    if (turn < -180) turn += 360;
    const next = clamp(grip.current.value + (turn / SWEEP) * MAX);
    grip.current = { angle, value: next };
    onChange(next);
  };
  const onUp = () => {
    if (!grip.current) return;
    onChange(Math.round(grip.current.value));
    grip.current = null;
  };
  const onKey = (e: KeyboardEvent) => {
    const to: Record<string, number> = {
      ArrowUp: step + 1,
      ArrowRight: step + 1,
      ArrowDown: step - 1,
      ArrowLeft: step - 1,
      PageUp: step + 3,
      PageDown: step - 3,
      Home: 0,
      End: MAX,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    onChange(clamp(to[e.key]));
  };

  return (
    <div className={s.dialRow}>
      <button
        type="button"
        className={s.round}
        aria-label="Hold back less noise"
        disabled={step === 0}
        onClick={() => onChange(clamp(step - 1))}
      >
        <Minus aria-hidden="true" />
      </button>
      <div
        className={s.dial}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={MAX}
        aria-valuenow={step}
        aria-valuetext={`${step} of ${MAX}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
      >
        <svg viewBox="-110 -110 220 220" aria-hidden="true">
          {TICKS.map((t) => (
            <line
              key={t}
              y1="-104"
              y2="-92"
              transform={`rotate(${t * (SWEEP / MAX) - SWEEP / 2})`}
              data-on={t <= step}
            />
          ))}
          <circle r="78" className={s.knobEdge} />
          <circle r="72" className={s.knob} />
          <g transform={`rotate(${(value * (SWEEP / MAX) - SWEEP / 2).toFixed(2)})`}>
            <rect x="-5" y="-62" width="10" height="26" rx="5" className={s.pointer} />
          </g>
        </svg>
        <output aria-hidden="true">{step}</output>
      </div>
      <button
        type="button"
        className={s.round}
        aria-label="Hold back more noise"
        disabled={step === MAX}
        onClick={() => onChange(clamp(step + 1))}
      >
        <Plus aria-hidden="true" />
      </button>
    </div>
  );
}
