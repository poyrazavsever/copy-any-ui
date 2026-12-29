"use client";

import { Minus, Plus } from "lucide-react";
import s from "./butcher-bbq.module.css";

export function Stepper({
  label,
  value,
  min,
  max,
  step = 1,
  show = String(value),
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  show?: string;
  onChange: (n: number) => void;
}) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a small group of two buttons, not a form fieldset
    <div className={s.stepper} role="group" aria-label={label}>
      <button
        type="button"
        aria-label={`${label}: less`}
        disabled={value <= min}
        onClick={() => onChange(value - step)}
      >
        <Minus size={20} strokeWidth={2.5} aria-hidden="true" />
      </button>
      <output>{show}</output>
      <button
        type="button"
        aria-label={`${label}: more`}
        disabled={value >= max}
        onClick={() => onChange(value + step)}
      >
        <Plus size={20} strokeWidth={2.5} aria-hidden="true" />
      </button>
    </div>
  );
}
