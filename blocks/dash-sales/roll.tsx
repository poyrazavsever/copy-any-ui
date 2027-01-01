import type { CSSProperties } from "react";
import s from "./dash-sales.module.css";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/** A number whose digits roll to the next one. Places are counted from the right, so pounds stay pounds. */
export function Roll({ text }: { text: string }) {
  const signs = [...text].map((sign, i) => ({ sign, place: text.length - i }));
  return (
    <>
      <span className={s.hidden}>{text}</span>
      <span className={s.roll} aria-hidden="true">
        {signs.map(({ sign, place }) =>
          /\d/.test(sign) ? (
            <span key={place} className={s.digit}>
              <span style={{ "--digit": Number(sign), "--place": place } as CSSProperties}>
                {DIGITS.map((d) => (
                  <i key={d}>{d}</i>
                ))}
              </span>
            </span>
          ) : (
            <span key={`${place}${sign}`}>{sign}</span>
          ),
        )}
      </span>
    </>
  );
}
