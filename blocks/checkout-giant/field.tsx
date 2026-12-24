import type { InputHTMLAttributes } from "react";
import s from "./checkout-giant.module.css";
import type { FieldId } from "./order";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "onChange" | "onBlur"> & {
  id: FieldId;
  label: string;
  value: string;
  error?: string | null;
  done: boolean;
  /** Columns out of twelve. */
  wide: number;
  onType: (id: FieldId, value: string) => void;
  onLeave: (id: FieldId) => void;
};

export function Field({ id, label, value, error, done, wide, onType, onLeave, ...rest }: Props) {
  return (
    <div className={s.field} data-wide={wide} data-done={done || undefined}>
      <input
        {...rest}
        id={`cg-${id}`}
        spellCheck={false}
        value={value}
        placeholder=" "
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `cg-${id}-error` : undefined}
        onChange={(e) => onType(id, e.target.value)}
        onBlur={() => onLeave(id)}
      />
      <label htmlFor={`cg-${id}`}>{label}</label>
      <p id={`cg-${id}-error`}>{error}</p>
    </div>
  );
}
