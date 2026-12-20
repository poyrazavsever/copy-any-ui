"use client";

import { type RefObject, useEffect, useRef, useState } from "react";

/**
 * A reading bar for a long article in its own scrolling box: it fills as you read, carries a
 * small notch for every heading, and each notch fills in as you pass that section. The time
 * left counts down beside it. The bar is moved through a CSS variable on every frame of
 * scrolling, not through React, so it never lags. Pass the scrolling element's ref.
 */
const css = `
.drape-read { display: grid; gap: 0.4rem; }
.drape-read__track { position: relative; height: 4px; border-radius: 999px;
  background: color-mix(in oklab, var(--foreground, #000) 10%, transparent); }
.drape-read__fill { position: absolute; inset: 0; border-radius: inherit; background: var(--read-color, var(--primary));
  transform-origin: 0 50%; transform: scaleX(var(--read, 0)); }
.drape-read__mark { position: absolute; top: 50%; width: 10px; height: 10px; margin-left: -5px; translate: 0 -50%; border-radius: 999px;
  background: var(--card, #fff); border: 2px solid color-mix(in oklab, var(--foreground, #000) 22%, transparent);
  transition: border-color var(--dui-duration-base, 220ms), background-color var(--dui-duration-base, 220ms), transform var(--dui-duration-slow, 360ms) var(--dui-ease-spring, ease-out); }
.drape-read__mark[data-passed] { border-color: var(--read-color, var(--primary)); background: var(--read-color, var(--primary)); transform: scale(1.25); }
.drape-read__mark:hover, .drape-read__mark:focus-visible { transform: scale(1.5); outline: none; }
@media (prefers-reduced-motion: reduce) { .drape-read__mark { transition-duration: 1ms; } }
`;

interface Mark {
  at: number;
  label: string;
  el: HTMLElement;
}

interface ReadingMeterProps {
  scroller: RefObject<HTMLElement | null>;
  /** Elements inside the scroller that get a notch; headings by default. */
  markSelector?: string;
  /** Reading time of the whole article, to show minutes left. */
  minutes?: number;
  className?: string;
}

export function ReadingMeter({
  scroller,
  markSelector = "h3",
  minutes,
  className = "",
}: ReadingMeterProps) {
  const root = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [read, setRead] = useState(0);

  useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    let frame = 0;
    const measure = () => {
      const max = Math.max(1, box.scrollHeight - box.clientHeight);
      const els = Array.from(box.querySelectorAll<HTMLElement>(markSelector));
      setMarks(
        els.map((el) => ({
          el,
          label: el.textContent ?? "",
          // A section counts as reached when its heading is a third of the way down the box.
          at: Math.min(1, Math.max(0, (el.offsetTop - box.clientHeight / 3) / max)),
        })),
      );
    };
    const update = () => {
      frame = 0;
      const max = Math.max(1, box.scrollHeight - box.clientHeight);
      const p = Math.min(1, Math.max(0, box.scrollTop / max));
      root.current?.style.setProperty("--read", String(p));
      // Coarse steps for React: the notches and the minutes, not every pixel.
      setRead(Math.round(p * 100) / 100);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    measure();
    update();
    const ro = new ResizeObserver(() => {
      measure();
      update();
    });
    ro.observe(box);
    box.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      box.removeEventListener("scroll", onScroll);
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [scroller, markSelector]);

  const jump = (m: Mark) => {
    const box = scroller.current;
    if (!box) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ top: m.el.offsetTop - 12, behavior: reduce ? "auto" : "smooth" });
  };

  const left = minutes ? Math.max(0, Math.ceil(minutes * (1 - read))) : null;

  return (
    <div ref={root} className={`drape-read ${className}`}>
      <style href="drapeui-reading-meter" precedence="drapeui">
        {css}
      </style>
      <div
        className="drape-read__track"
        role="progressbar"
        aria-label="Reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(read * 100)}
      >
        <span className="drape-read__fill" />
      </div>
      <div className="relative -mt-[calc(0.4rem+4px)] h-1">
        {marks.map((m) => (
          <button
            key={m.label}
            type="button"
            className="drape-read__mark"
            data-passed={read >= m.at ? "" : undefined}
            style={{ left: `${Math.round(m.at * 10000) / 100}%` }}
            aria-label={`Jump to ${m.label}`}
            title={m.label}
            onClick={() => jump(m)}
          />
        ))}
      </div>
      {left !== null && (
        <p className="text-xs text-muted-foreground tabular-nums">
          {left === 0 ? "Finished" : `${left} min left`}
        </p>
      )}
    </div>
  );
}
