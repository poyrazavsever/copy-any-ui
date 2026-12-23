---
name: scramble
title: Scramble
category: text
summary: Text that resolves from random glyphs into the real words, left to right, on mount or on hover.
---

# Scramble

The text starts as a row of random characters that keep changing. From left to right, each one settles into the real letter, like a message being decoded. The unsolved part is dimmer, so the eye follows the edge where it resolves.

## Use it for

- Short labels with a technical or secretive mood: a status line, a product code name, a nav link on hover.
- Not for sentences or body text, and not for anything that must be readable the moment it appears.

## Build it

A client component. One `requestAnimationFrame` loop writes the solved part and the scrambled tail straight into two spans; new glyphs are drawn about every 45ms, which reads as decoding rather than noise. The real text sits invisibly underneath to hold the width while glyphs of other widths pass through.

<!-- source: components/motion/scramble.tsx -->
```tsx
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
```

```tsx
<Scramble text="ACCESS GRANTED" as="p" className="font-mono text-3xl font-bold" />
<Scramble text="Docs" trigger="hover" className="font-mono" />
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `duration` (ms) | `1400` | `900` | `600` |
| `glyphs` | `"·:-+"` | letters, digits, symbols | `"!<>-_\\/[]{}=+*^?#"` |

- **Monospace fonts look best:** every glyph has the same width, so the tail doesn't jitter.
- **Numbers:** use `glyphs="0123456789"` for a slot-machine feel.
- **Hover on links:** wrap the link text, not the link, and keep `duration` short.

## Accessibility

- Screen readers get the real text from a visually hidden copy. The scrambled glyphs are `aria-hidden`.
- With reduced motion the text is shown as is. Hover only triggers for a mouse.
