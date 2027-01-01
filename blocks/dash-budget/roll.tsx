import type { CSSProperties } from "react";
import s from "./dash-budget.module.css";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** An amount whose figures roll to their new place. */
export function Roll({ children }: { children: string }) {
  const marks = [...children];
  return (
    <>
      <span className={s.hidden}>{children}</span>
      <span className={s.roll} aria-hidden="true">
        {marks.map((mark, i) => {
          const place = marks.length - i;
          return /\d/.test(mark) ? (
            <span key={place} className={s.digit}>
              <span style={{ "--n": mark } as CSSProperties}>
                {DIGITS.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </span>
            </span>
          ) : (
            <span key={`${mark}${place}`}>{mark}</span>
          );
        })}
      </span>
    </>
  );
}
