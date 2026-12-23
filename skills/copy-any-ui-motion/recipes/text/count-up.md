---
name: count-up
title: Count up
category: text
summary: A number that counts up to its value when it scrolls into view, without shifting the layout.
---

# Count up

A figure starts at zero and climbs to its value the first time it comes into view. It moves fast at first and slows down on the last digits. Prefixes, suffixes, decimals and thousands separators are kept throughout.

## Use it for

- One row of stats lower down a landing or about page, at most once per page.
- Not above the fold. Stats that count from zero on every visit are a well-known sign of a generated page, and they delay the real number; most stat rows read better with the number simply there.
- Not for numbers people need to read right away, like prices, balances or table cells. Not for numbers that update live; set those directly.

## Build it

A client component. An `IntersectionObserver` starts the count once, and `requestAnimationFrame` writes each frame straight to the DOM, so React doesn't re-render. The final value sits invisibly underneath and reserves the width. With `tabular-nums` the digits keep the same width, so nothing around the number moves.

<!-- source: components/motion/count-up.tsx -->
```tsx
"use client";

import { useEffect, useRef } from "react";

/**
 * A number that counts up to its value the first time it scrolls into view.
 * The final value reserves the width, and digits are tabular, so nothing around it moves.
 */
interface CountUpProps {
  value: number;
  /** Where the count starts. */
  from?: number;
  decimals?: number;
  /** Text before the number, e.g. "$". */
  prefix?: string;
  /** Text after the number, e.g. "%" or "k+". */
  suffix?: string;
  /** Length of the count in ms. Bigger numbers can take a little longer. */
  duration?: number;
  /** Grouping and decimal marks. Fixed by default so server and client agree. */
  locale?: string;
  className?: string;
}

export function CountUp({
  value,
  from = 0,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 1600,
  locale = "en-US",
  className = "",
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const format = (n: number) =>
    `${prefix}${n.toLocaleString(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}${suffix}`;
  const start = format(from);
  const end = format(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fmt = new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    const show = (n: number) => {
      el.textContent = `${prefix}${fmt.format(n)}${suffix}`;
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show(value);
      return;
    }
    let frame = 0;
    const run = () => {
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min((now - t0) / duration, 1);
        // Ease out quart: fast at first, settling gently on the final digit.
        show(from + (value - from) * (1 - (1 - t) ** 4));
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        run();
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, from, decimals, prefix, suffix, duration, locale]);

  return (
    <span className={`inline-grid tabular-nums ${className}`}>
      <span className="sr-only">{end}</span>
      {/* The invisible final value holds the width; the live one sits on top of it. */}
      <span aria-hidden className="invisible [grid-area:1/1]">
        {end}
      </span>
      <span ref={ref} aria-hidden className="text-end [grid-area:1/1]">
        {start}
      </span>
    </span>
  );
}
```

```tsx
<CountUp value={48200} prefix="$" />
<CountUp value={99.98} decimals={2} suffix="%" />
<CountUp value={1250} suffix="+" duration={2000} />
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `duration` (ms) | `2200` | `1600` | `1200` |
| `from` | `value * 0.8` | `0` | `0` |

- **Calm designs:** start close to the value (`from={value * 0.8}`), so it settles in rather than racing up.
- **Locale:** `locale` defaults to `en-US` so the server and the browser print the same marks. Set it to the site's language, not the visitor's.
- **Monospace or technical designs:** set the number in the mono font; the effect reads like a gauge.

## Accessibility

- Screen readers get the final value from a visually hidden copy. The counting digits are `aria-hidden`.
- With reduced motion the final value is shown at once.
