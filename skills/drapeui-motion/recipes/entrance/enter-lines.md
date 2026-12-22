---
name: enter-lines
title: Enter lines
category: entrance
summary: A headline whose lines slide up from behind an invisible edge, one after another.
---

# Enter lines

Each line of the headline slides up from behind its own invisible edge, one after another, the way editorial sites and film titles open. It's the entrance with the most presence for the least cost.

## Use it for

- One big headline of two to four lines.
- Not for body text, and not for headlines that wrap differently on every screen unless you pass the lines per breakpoint.

## Build it

No JavaScript. Each line is a block that clips (`overflow: clip`), and its text slides up from 110% below. Only `transform` changes, nothing fades, so the text counts as painted at once: in Chromium its largest paint (LCP) came at 130ms, the earliest of every entrance we tested.

Pass the lines yourself. A line break chosen by the browser can't be masked, and you know where the phrase should break.

<!-- source: components/motion/enter-lines.tsx -->
```tsx
import type { CSSProperties, ElementType } from "react";

/**
 * A headline whose lines rise into view from behind an invisible edge, one after another,
 * the way editorial sites and film titles do it. Each line is its own mask: the text
 * slides up from just below the line's box, which clips it. Pure CSS, so it plays with
 * the first paint; with reduced motion the headline is simply there.
 *
 * Pass the lines yourself: a line break chosen by the browser can't be masked, and you
 * know where the phrase should break.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
/* Room above for Ğ, İ and Ö and below for the tail of Ç, without changing the layout. */
.drape-enter-lines > span { display: block; clip-path: inset(-0.16em -0.1em -0.26em); }
.drape-enter-lines > span > span {
  display: block;
  animation: drape-enter-line calc(var(--dui-duration-slow, 320ms) * 2.4)
    var(--dui-ease-out, cubic-bezier(0.16, 1, 0.3, 1)) both;
  animation-delay: calc(var(--lines-delay, 0ms) + var(--i) * var(--dui-stagger, 40ms) * 3);
}
@keyframes drape-enter-line {
  from { transform: translateY(calc(100% + 0.5em)); }
}
@media (prefers-reduced-motion: reduce) {
  .drape-enter-lines > span > span { animation: none; }
}
}
`;

interface EnterLinesProps {
  lines: string[];
  as?: ElementType;
  className?: string;
  /** Wait before the first line, e.g. to follow another entrance. */
  delay?: string;
}

export function EnterLines({ lines, as: Tag = "h1", className = "", delay }: EnterLinesProps) {
  return (
    <Tag
      className={`drape-enter-lines ${className}`}
      style={(delay ? { "--lines-delay": delay } : {}) as CSSProperties}
    >
      <style href="drapeui-enter-lines" precedence="drapeui">
        {css}
      </style>
      {lines.map((line, i) => (
        <span key={line}>
          <span style={{ "--i": i } as CSSProperties}>{line}</span>{" "}
        </span>
      ))}
    </Tag>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Line gap | `--dui-stagger × 3` | same | same |
| Length | `--dui-duration-slow × 2.4` | same | same |

- `delay` lets it follow another entrance, such as a label above it.

## Accessibility

- The headline is one heading with its full text; the line spans don't change what's read out.
- With reduced motion it's simply there.

Tested in Chromium, Firefox and WebKit; see the [entrance guide](../../../../guides/entrance.md#enter-lines).
