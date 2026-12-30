import type { CSSProperties } from "react";
import s from "./price-list-salon.module.css";

const units = ["ones", "tens", "hundreds", "thousands"] as const;

/**
 * A number whose digits roll to the next value. The digits are drawn by CSS, so a screen reader
 * and a text search only meet the plain number.
 */
export function Figure({
  value,
  places,
  sign = "",
}: {
  value: number;
  places: 1 | 2 | 3 | 4;
  sign?: string;
}) {
  return (
    <span className={s.figure}>
      <span className={s.hidden}>
        {sign}
        {value}
      </span>
      <span aria-hidden="true" className={s.digits}>
        {sign && <span className={s.sign} data-sign={sign} />}
        {units
          .slice(0, places)
          .map((unit, i) => (
            <span
              className={s.digit}
              data-blank={(i > 0 && value < 10 ** i) || undefined}
              key={unit}
              style={{ "--d": Math.floor(value / 10 ** i) % 10, "--i": i } as CSSProperties}
            />
          ))
          .reverse()}
      </span>
    </span>
  );
}
