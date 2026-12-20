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
