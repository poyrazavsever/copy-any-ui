---
name: rotating-words
title: Rotating words
category: text
summary: One word in a sentence cycles through alternatives, each sliding up into place.
---

# Rotating words

One word in a headline keeps changing: "Interfaces that feel *calm*", then *crisp*, then *alive*. The old word fades up and out while the new one rises in from below and sharpens from a slight blur.

## Use it for

- A hero headline where one word can honestly be several things: audiences, use cases, qualities.
- Not for the only place a key message appears, because most visitors see just the first word. Not for more than one element per screen.

## Build it

A client component. All the words are stacked in one grid cell, and the slot's width follows the current word: while the old word leaves, the space eases open or closed to the new word's width, then the new word rises into it. A short word like "you" doesn't sit in a gap made for "small teams", and the sentence closes up smoothly. The grid has one column exactly as wide as the slot (`minmax(0, 1fr)`); otherwise the column stays as wide as the longest word and the new word lands off-centre. `fit="longest"` keeps the old behaviour: the slot holds the longest word and the line never moves at all. A timer moves the current word on; keyframes play the exit and the entrance.

<!-- source: components/motion/rotating-words.tsx -->
```tsx
"use client";

import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * One word in a sentence that cycles through alternatives. Each new word slides up into
 * place as the old one leaves, and the slot eases to the new word's width, so a short word
 * doesn't sit in a gap and the sentence closes up around it smoothly. With `fit="longest"`
 * the slot keeps the longest word's width instead, and the line never moves at all.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-rotating-words-in {
  from {
    opacity: 0;
    transform: translateY(var(--rotate-distance, 0.55em));
    filter: blur(var(--rotate-blur, 4px));
  }
}
@keyframes drape-rotating-words-out {
  to {
    opacity: 0;
    transform: translateY(calc(var(--rotate-distance, 0.55em) * -1));
    filter: blur(var(--rotate-blur, 4px));
  }
}
.drape-rotating-words {
  /* The space opens (or closes) while the old word leaves, then the new word rises into it. */
  transition: width var(--dui-duration-base, 220ms) var(--dui-ease-in-out, ease-in-out);
  /* One column exactly as wide as the slot, so each word sits in the slot, not in a column
     sized for the longest word. */
  grid-template-columns: minmax(0, 1fr);
}
.drape-rotating-words-word {
  grid-area: 1 / 1;
  white-space: nowrap;
  opacity: 0;
}
.drape-rotating-words-word[data-state="current"] {
  opacity: 1;
}
.drape-rotating-words[data-started] [data-state="current"] {
  animation: drape-rotating-words-in var(--dui-duration-slow, 420ms)
    var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)) calc(var(--dui-duration-base, 220ms) * 0.6) both;
}
.drape-rotating-words [data-state="leaving"] {
  animation: drape-rotating-words-out var(--dui-duration-base, 220ms)
    var(--dui-ease-out, cubic-bezier(0.2, 0, 0, 1)) both;
}
}
`;

interface RotatingWordsProps {
  words: string[];
  /** Time each word stays, in ms. */
  interval?: number;
  className?: string;
  /** Where shorter words sit inside the slot. */
  align?: "start" | "center" | "end";
  /** "word": the slot eases to each word's width. "longest": it always holds the longest. */
  fit?: "word" | "longest";
}

export function RotatingWords({
  words,
  interval = 2200,
  className = "",
  align = "start",
  fit = "word",
}: RotatingWordsProps) {
  const slot = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number>();
  const [index, setIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const count = words.length;

  useEffect(() => {
    if (count < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      setStarted(true);
      setIndex((i) => (i + 1) % count);
    }, interval);
    return () => clearInterval(id);
  }, [count, interval]);

  const previous = (index - 1 + count) % count;

  // Size the slot to the current word before paint, and again once fonts load or the window resizes.
  useLayoutEffect(() => {
    const el = slot.current;
    if (!el || fit === "longest") return;
    const measure = () => {
      const word = el.querySelectorAll<HTMLElement>(".drape-rotating-words-word")[index];
      if (word) setWidth(word.scrollWidth);
    };
    measure();
    document.fonts?.ready.then(measure);
    addEventListener("resize", measure);
    return () => removeEventListener("resize", measure);
  }, [index, fit]);

  return (
    <span className={`whitespace-nowrap ${className}`}>
      <span className="sr-only">{words[0]}</span>
      <span
        aria-hidden
        ref={slot}
        className="drape-rotating-words inline-grid"
        data-started={started ? "" : undefined}
        style={{ justifyItems: align, width } as CSSProperties}
      >
        <style href="drapeui-rotating-words" precedence="drapeui">
          {css}
        </style>
        {words.map((word, i) => (
          <span
            key={word}
            className="drape-rotating-words-word"
            data-state={i === index ? "current" : started && i === previous ? "leaving" : undefined}
          >
            {word}
          </span>
        ))}
      </span>
    </span>
  );
}
```

```tsx
<h1>
  Interfaces that feel <RotatingWords words={["calm", "crisp", "alive"]} className="text-primary" />
</h1>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `interval` (ms) | `3000` | `2200` | `1800` |
| `--rotate-distance` | `0.3em` | `0.55em` | `0.8em` |
| `--rotate-blur` | `0px` | `4px` | `2px` |

- **Timing:** the entrance uses `--dui-ease-spring` and the exit `--dui-ease-out`, so springy designs overshoot as the word lands.
- **Placement:** mid-sentence, the default `fit="word"` keeps the words snug. Use `fit="longest"` where nothing may move, such as a line next to a fixed layout; it looks best as the last word of a line, where the reserved space shows least.
- **Bold designs:** give the word its own colour or a highlighter background.

## Accessibility

- Screen readers read the sentence once with the first word. The rotating words are `aria-hidden`, so they don't announce every change.
- With reduced motion the first word stays put.
- It runs forever, so keep it to one per page and away from text people need to read.
