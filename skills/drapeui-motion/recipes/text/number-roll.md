---
name: number-roll
title: Number roll
category: text
summary: Digits that roll to their new values like an odometer when a number changes, such as a price switching to yearly.
---

# Number roll

When the number changes, each digit rolls to its new value like an odometer: a price switching between monthly and yearly, a live total, a score. Only the digits that change move, which makes the change easy to follow.

## Use it for

- Prices that switch with a toggle.
- Live counters and totals that change while people watch.
- Not for a number that counts up once on arrival; use [count up](count-up.md).

## Build it

Each digit is a column of 0–9 in a box one line tall, moved with `translateY` to the right digit, so only `transform` changes. Digits are keyed by their place from the right, so the tens digit stays the tens digit when the number grows. `Intl.NumberFormat` does the formatting (currency, grouping), and digits are tabular, so the width only changes when the number of digits does, and then smoothly: a new place opens its own space (`grid-template-columns` from `0fr` to `1fr`) while its digit rolls in, and a leaving place rolls out and closes. The first version simply added the digit, and the price and everything after it jumped. Screen readers get the plain formatted number.

<!-- source: components/motion/number-roll.tsx -->
```tsx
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
```

```tsx
<NumberRoll value={yearly ? 1490 : 149} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Roll | `--dui-duration-slow` × 1.8 | same | same, overshoots |
| Stagger per digit | `35ms` | `35ms` | `35ms` |

- When the number of digits changes (149 to 1,490), what comes after it glides over. Reserve room if nothing may move.

## Accessibility

- The formatted number is in a visually hidden copy; the columns are `aria-hidden`.
- With reduced motion the digits change without rolling.
