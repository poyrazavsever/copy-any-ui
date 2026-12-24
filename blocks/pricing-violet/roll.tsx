import type { CSSProperties } from "react";
import { money } from "./data";
import s from "./pricing-violet.module.css";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** A price on wheels. Every digit is a transition, so a new amount can arrive while the last one still rolls. */
export function Roll({
  amount,
  places = 4,
  wait = 0,
}: {
  amount: number;
  places?: number;
  wait?: number;
}) {
  const text = String(amount);
  return (
    <span className={s.roll} style={{ "--wait": `${wait}ms` } as CSSProperties}>
      <span className={s.srOnly}>{money(amount)}</span>
      <span aria-hidden="true">$</span>
      {Array.from({ length: places }, (_, i) => {
        const place = places - 1 - i;
        const digit = Number(text[text.length - 1 - place] ?? 0);
        const off = place >= text.length || undefined;
        return (
          <span key={`p${place}`} aria-hidden="true" className={s.place}>
            <span className={s.wheel} data-off={off}>
              <span style={{ "--digit": digit, "--late": i } as CSSProperties}>
                {DIGITS.map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </span>
            </span>
            {place === 3 && (
              <span className={s.comma} data-off={off}>
                ,
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}
