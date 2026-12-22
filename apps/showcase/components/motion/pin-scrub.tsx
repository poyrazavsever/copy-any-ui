"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";

/**
 * A stage that holds still while the page scrolls through it, and tells its drawing how far
 * along the reader is, from 0 to 1. Scrolling back plays it back. There is nothing to find or
 * learn: the gesture is the one people are already making.
 */

const css = `
@layer theme, base, components, utilities;
@layer components {
  .drape-pin { position: relative; height: var(--pin-length); }
  .drape-pin__stage { position: sticky; top: var(--pin-top, 0px); min-height: calc(100svh - var(--pin-top, 0px)); display: grid; align-content: center; overflow-x: clip; }
  @media (prefers-reduced-motion: reduce) {
    .drape-pin { height: auto; }
    .drape-pin__stage { position: static; min-height: 0; }
  }
}
`;

interface PinScrubProps {
  /** The drawing, given the progress from 0 to 1. */
  children: (progress: number) => ReactNode;
  /** Height of the whole passage. 200svh means one extra screen of scrolling. */
  length?: string;
  /** Share of the passage that rests at each end, so the first and last state can be read. */
  rest?: number;
  /** What to show when motion is reduced and nothing is pinned. */
  still?: number;
  /** Height of a sticky header above the stage, e.g. "4rem". */
  top?: string;
  className?: string;
}

export function PinScrub({
  children,
  length = "220svh",
  rest = 0.12,
  still = 1,
  top = "0px",
  className = "",
}: PinScrubProps) {
  const outer = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (!outer.current || !stage.current) return;
      if (reduced.matches) {
        setProgress(still);
        return;
      }
      const box = outer.current.getBoundingClientRect();
      const room = box.height - stage.current.offsetHeight;
      const offset = Number.parseFloat(getComputedStyle(stage.current).top) || 0;
      const passed = room > 0 ? (offset - box.top) / room : 0;
      const p = Math.min(1, Math.max(0, (passed - rest) / (1 - 2 * rest)));
      // Steps of a thousandth: off screen the value stops changing, so nothing re-renders.
      setProgress(Math.round(p * 1000) / 1000);
    };
    const ask = () => {
      frame ||= requestAnimationFrame(measure);
    };
    measure();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    reduced.addEventListener("change", ask);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
      reduced.removeEventListener("change", ask);
    };
  }, [rest, still]);

  return (
    <div
      ref={outer}
      className={`drape-pin ${className}`}
      style={{ "--pin-length": length, "--pin-top": top } as CSSProperties}
    >
      <style href="drapeui-pin-scrub" precedence="drapeui">
        {css}
      </style>
      <div ref={stage} className="drape-pin__stage">
        {children(progress)}
      </div>
    </div>
  );
}
