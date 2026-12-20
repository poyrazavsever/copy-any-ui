"use client";

import { useEffect, useRef } from "react";

/**
 * Long text in its own scrolling box that fades in as you read it: words below the reading
 * line are faint and brighten as they rise to it, and words that have scrolled past the
 * top dim again, so your eye stays on the band you're reading. Opacity is tied to the
 * scroll position, word by word, written straight to the DOM on each frame. All the words
 * are plain text from the start, so it's indexed and read out as written. With reduced
 * motion every word is simply at full strength.
 */
const css = `
.drape-sread { position: relative; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }
.drape-sread__body { position: relative; }
.drape-sread__body span { transition: opacity 140ms linear; }
`;

interface ScrollReadProps {
  paragraphs: string[];
  /** Where the reading line sits, from 0 (top) to 1 (bottom). */
  line?: number;
  /** Opacity of words not yet read. */
  from?: number;
  className?: string;
  /** Accessible name of the scrolling region. */
  label: string;
}

export function ScrollRead({
  paragraphs,
  line = 0.6,
  from = 0.14,
  className = "",
  label,
}: ScrollReadProps) {
  const box = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const words = Array.from(el.querySelectorAll<HTMLElement>(".drape-sread__body span"));
    let tops: number[] = [];
    let frame = 0;
    const measure = () => {
      tops = words.map((w) => w.offsetTop + w.offsetHeight / 2);
    };
    const paint = () => {
      frame = 0;
      const h = el.clientHeight || 1;
      const s = el.scrollTop;
      for (let i = 0; i < words.length; i++) {
        const rel = (tops[i] - s) / h;
        let o = 1;
        // Below the reading line: faint, brightening as it rises.
        if (rel > line) o = 1 - Math.min(1, (rel - line) / (1 - line + 0.05)) * (1 - from);
        // Past the top: dim again, a little.
        else if (rel < 0.12) o = 0.35 + Math.max(0, rel / 0.12) * 0.65;
        words[i].style.opacity = o.toFixed(2);
      }
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    measure();
    paint();
    el.addEventListener("scroll", queue, { passive: true });
    const ro = new ResizeObserver(() => {
      measure();
      queue();
    });
    ro.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", queue);
      ro.disconnect();
    };
  }, [line, from]);

  return (
    <section
      ref={box}
      aria-label={label}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region must be reachable by keyboard
      tabIndex={0}
      className={`drape-sread ${className}`}
    >
      <style href="drapeui-scroll-read" precedence="drapeui">
        {css}
      </style>
      <div className="drape-sread__body">
        {paragraphs.map((p) => (
          <p key={p.slice(0, 24)}>
            {p.split(" ").map((w, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: words of a fixed paragraph
              <span key={i}>{`${w} `}</span>
            ))}
          </p>
        ))}
      </div>
    </section>
  );
}
