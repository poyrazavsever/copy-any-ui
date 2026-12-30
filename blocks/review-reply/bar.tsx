import type { CSSProperties } from "react";
import s from "./review-reply.module.css";

const STEPS = [1, 2, 3, 4, 5];

/** Five steps instead of stars. A part of a step is filled for an average. */
export function Bar({ value }: { value: number }) {
  return (
    <span aria-hidden="true" className={s.bar}>
      {STEPS.map((step) => (
        <span
          key={step}
          style={{ "--fill": Math.min(1, Math.max(0, value - step + 1)) } as CSSProperties}
        />
      ))}
    </span>
  );
}
