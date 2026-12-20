"use client";

import { type ElementType, type PointerEvent, useLayoutEffect, useRef } from "react";

/**
 * Text that decodes from random glyphs into the real words, left to right.
 * Plays on mount, or each time the mouse enters. Writes to the DOM directly, so it never re-renders.
 */
interface ScrambleProps {
  text: string;
  /** Play once on mount, or every time the mouse enters. */
  trigger?: "mount" | "hover";
  /** Total time to resolve, in ms. */
  duration?: number;
  /** Glyphs to scramble through. Match them to the font: digits for numbers, mono for code. */
  glyphs?: string;
  as?: ElementType;
  className?: string;
}

export function Scramble({
  text,
  trigger = "mount",
  duration = 900,
  glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>?",
  as: Tag = "span",
  className = "",
}: ScrambleProps) {
  const done = useRef<HTMLSpanElement>(null);
  const tail = useRef<HTMLSpanElement>(null);
  const frame = useRef(0);

  const play = () => {
    const a = done.current;
    const b = tail.current;
    if (!a || !b || frame.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const chars = Array.from(text);
    const t0 = performance.now();
    let last = 0;
    const step = (now: number) => {
      const t = Math.min((now - t0) / duration, 1);
      // New glyphs every ~45ms; a new glyph every frame reads as noise, not decoding.
      if (now - last > 45 || t === 1) {
        last = now;
        const solved = Math.floor(t * chars.length);
        a.textContent = chars.slice(0, solved).join("");
        b.textContent = chars
          .slice(solved)
          .map((c) => (c.trim() ? glyphs[Math.floor(Math.random() * glyphs.length)] : c))
          .join("");
      }
      frame.current = t < 1 ? requestAnimationFrame(step) : 0;
    };
    step(t0);
  };

  // Layout effect: the first scrambled frame lands before paint, so the real text never flashes.
  // biome-ignore lint/correctness/useExhaustiveDependencies: replay only when the text changes
  useLayoutEffect(() => {
    if (trigger === "mount") play();
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      if (done.current) done.current.textContent = text;
      if (tail.current) tail.current.textContent = "";
    };
  }, [text, trigger]);

  const enter = (event: PointerEvent) => {
    if (trigger === "hover" && event.pointerType === "mouse") play();
  };

  return (
    <Tag className={`inline-grid ${className}`} onPointerEnter={enter}>
      <span className="sr-only">{text}</span>
      {/* The real text, invisible, holds the width while glyphs of other widths pass through. */}
      <span aria-hidden className="invisible [grid-area:1/1]">
        {text}
      </span>
      <span aria-hidden className="whitespace-pre-wrap text-start [grid-area:1/1]">
        <span ref={done}>{text}</span>
        <span ref={tail} className="opacity-50" />
      </span>
    </Tag>
  );
}
