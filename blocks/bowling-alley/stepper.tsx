import { Minus, Plus } from "lucide-react";
import s from "./bowling-alley.module.css";

export function Stepper({
  label,
  hint,
  value,
  least,
  most,
  onChange,
}: {
  label: string;
  hint?: string;
  value: number;
  least: number;
  most: number;
  onChange: (value: number) => void;
}) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be laid out as one row everywhere
    <div className={s.stepper} role="group" aria-label={label}>
      <span>
        {label}
        {hint ? <small>{hint}</small> : null}
      </span>
      <button
        type="button"
        aria-label={`One less: ${label}`}
        aria-disabled={value <= least}
        onClick={() => value > least && onChange(value - 1)}
      >
        <Minus size={18} aria-hidden="true" />
      </button>
      <output>{value}</output>
      <button
        type="button"
        aria-label={`One more: ${label}`}
        aria-disabled={value >= most}
        onClick={() => value < most && onChange(value + 1)}
      >
        <Plus size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
