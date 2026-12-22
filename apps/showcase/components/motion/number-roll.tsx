"use client";

import { type CSSProperties, useLayoutEffect, useRef, useState } from "react";

/**
 * A number whose digits roll to their new values when it changes, like an odometer: for a
 * price that switches between monthly and yearly, a live total, a score. Each digit is a
 * column of 0–9 that slides. When the number gains or loses a digit (149 to 1,490), the new
 * digit opens its own space and rolls in, and a leaving one rolls out and closes up, so the
 * width changes smoothly instead of jumping. Screen readers get the plain number.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-roll { display: inline-flex; font-variant-numeric: tabular-nums; white-space: nowrap; }
.drape-roll-slot { display: inline-grid; grid-template-columns: 1fr;
  transition: grid-template-columns calc(var(--dui-duration-slow, 320ms) * 1.6) var(--dui-ease-in-out, ease-in-out),
    opacity var(--dui-duration-slow, 320ms) var(--dui-ease-out, ease-out); }
.drape-roll-slot > span { min-width: 0; overflow: clip; }
.drape-roll-slot[data-gone] { grid-template-columns: 0fr; opacity: 0; }
.drape-roll-digit { display: block; height: 1lh; overflow: clip; }
.drape-roll-digit > span { display: flex; flex-direction: column; text-align: center;
  transform: translateY(calc(var(--d) * -1lh));
  transition: transform calc(var(--dui-duration-slow, 320ms) * 1.8) var(--dui-ease-spring, var(--dui-ease-out, ease-out));
  transition-delay: calc(var(--i) * 35ms); }
@media (prefers-reduced-motion: reduce) {
  .drape-roll-slot, .drape-roll-digit > span { transition: none; }
}
}
`;

const DIGITS = "0123456789".split("");

/** "$1,490 / yr" → ["$", "1,490", " / yr"]: digits and the separators between them in the middle. */
const split = (text: string) => {
  const first = text.search(/\d/);
  if (first < 0) return ["", "", text];
  let last = text.length - 1;
  while (!/\d/.test(text[last])) last--;
  return [text.slice(0, first), text.slice(first, last + 1), text.slice(last + 1)];
};

export function NumberRoll({
  value,
  locale = "en-US",
  format,
  className = "",
}: {
  value: number;
  locale?: string;
  /** `Intl.NumberFormat` options: currency, decimals, grouping. */
  format?: Intl.NumberFormatOptions;
  className?: string;
}) {
  const text = new Intl.NumberFormat(locale, format).format(value);
  const [prefix, body, suffix] = split(text);
  // Places count from the right, so the tens digit stays the tens digit as the number grows.
  const now = Array.from(body).reverse();

  const last = useRef(body);
  const [before, setBefore] = useState<string[] | null>(null);
  const [arriving, setArriving] = useState(false);
  useLayoutEffect(() => {
    if (last.current === body) return;
    setBefore(Array.from(last.current).reverse());
    last.current = body;
    // New places render closed for a frame, then open, so they grow in instead of popping.
    setArriving(true);
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setArriving(false));
    });
    const done = setTimeout(() => setBefore(null), 1200);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(done);
    };
  }, [body]);

  const places = Math.max(now.length, before?.length ?? 0);
  const slots = Array.from({ length: places }, (_, p) => places - 1 - p);

  return (
    <span className={`drape-roll ${className}`}>
      <style href="drapeui-number-roll" precedence="drapeui">
        {css}
      </style>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{prefix}</span>
      {slots.map((p) => {
        const leaving = p >= now.length;
        const entering = arriving && before !== null && p >= before.length;
        const c = leaving ? (before?.[p] ?? "") : now[p];
        const gone = leaving || entering;
        return (
          <span key={p} aria-hidden className="drape-roll-slot" data-gone={gone || undefined}>
            <span>
              {/\d/.test(c) ? (
                <span
                  className="drape-roll-digit"
                  style={{ "--d": gone ? 0 : Number(c), "--i": p } as CSSProperties}
                >
                  <span>
                    {DIGITS.map((d) => (
                      <span key={d}>{d}</span>
                    ))}
                  </span>
                </span>
              ) : (
                c
              )}
            </span>
          </span>
        );
      })}
      <span aria-hidden>{suffix}</span>
    </span>
  );
}
