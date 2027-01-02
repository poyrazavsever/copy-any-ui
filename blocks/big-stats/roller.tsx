import type { CSSProperties } from "react";
import s from "./big-stats.module.css";

/* Advance widths of Noto Serif Display 500, in em. Its figures are all equally wide. */
const DIGIT = 0.559;
const SEPARATOR = 0.262;
const STRIP = "0\n1\n2\n3\n4\n5\n6\n7\n8\n9";

type Props = {
  /** The formatted number, such as "1,296" or "182.7". */
  value: string;
  /** The longest text this number can become. It keeps places that are empty now ready. */
  longest: string;
  before?: string;
  after?: string;
  className?: string;
};

/** A number whose digits roll to their new value. Only transforms and opacity move. */
export function Roller({ value, longest, before = "", after = "", className }: Props) {
  const lead = before ? DIGIT : 0;
  const shown = value.padStart(longest.length, " ");
  let x = lead;
  const places = [...longest].map((kind, i) => {
    const char = shown[i];
    const place = { char, x, digit: /\d/.test(kind), right: longest.length - i };
    if (char !== " ") x += /\d/.test(char) ? DIGIT : SEPARATOR;
    return place;
  });

  return (
    <span className={className}>
      <span className={s.srOnly}>{`${before}${value}${after}`}</span>
      <span
        className={s.roller}
        style={{ "--wide": x + (after ? 0.96 : 0) } as CSSProperties}
        aria-hidden="true"
      >
        {before && <span className={s.place}>{before}</span>}
        {places.map((p) => (
          <span
            key={p.right}
            className={s.place}
            data-empty={p.char === " " || undefined}
            style={{ "--x": p.x, "--late": p.right } as CSSProperties}
          >
            {p.digit ? (
              <span className={s.window}>
                <span className={s.strip} style={{ "--digit": Number(p.char) } as CSSProperties}>
                  {STRIP}
                </span>
              </span>
            ) : (
              longest[longest.length - p.right]
            )}
          </span>
        ))}
        {after && (
          <span className={s.place} style={{ "--x": x } as CSSProperties}>
            {after}
          </span>
        )}
      </span>
    </span>
  );
}
