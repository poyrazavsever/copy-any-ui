---
name: text-roll
title: Text roll
category: hover
summary: A label whose letters roll up one after another on hover and focus, and a fresh copy rolls in.
---

# Text roll

A short label, usually a navigation link or a button, whose letters roll up one after another when the pointer rests on it, with a fresh copy rolling in from below. Playful, and it never changes the label's width.

## Use it for

- Navigation links and short button labels, one to two words.
- Not for long text or anything people read while it moves.

## Build it

No JavaScript. Each letter is a two-high column clipped to one line; on hover the column moves up by one line, each letter a moment after the last. The real text sits in a screen-reader-only span, and the letter columns are hidden from assistive tech, so the label is read once. Put it inside the link or button; it reacts to that element's hover and `:focus-visible`.

<!-- source: components/motion/text-roll.tsx -->
```tsx
import { type CSSProperties, Fragment } from "react";

/**
 * A label whose letters roll up on hover and keyboard focus, each one a moment after the
 * last, and a fresh copy rolls in from below. The text never changes width, so nothing
 * around it moves. Pure CSS; only on devices that can hover.
 *
 * Put it inside the link or button that receives hover and focus.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-text-roll { display: inline-flex; overflow: clip; line-height: var(--roll-line, 1.25); height: calc(var(--roll-line, 1.25) * 1em); }
.drape-text-roll > span[aria-hidden] { display: inline-flex; flex-direction: column; }
.drape-text-roll > span[aria-hidden] > span {
  transition: transform var(--dui-duration-slow, 320ms) var(--dui-ease-out, ease-out);
  transition-delay: calc(var(--i) * var(--dui-stagger, 40ms) * 0.5);
  white-space: pre;
}
@media (hover: hover) {
  :hover > .drape-text-roll > span[aria-hidden] > span { transform: translateY(-100%); }
}
:focus-visible > .drape-text-roll > span[aria-hidden] > span { transform: translateY(-100%); }
@media (prefers-reduced-motion: reduce) {
  .drape-text-roll > span[aria-hidden] > span { transition: none; }
}
}
`;

export function TextRoll({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`drape-text-roll ${className}`}>
      <style href="drapeui-text-roll" precedence="drapeui">
        {css}
      </style>
      <span className="sr-only">{text}</span>
      {Array.from(text).map((ch, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed text, position is identity
        <Fragment key={i}>
          <span aria-hidden style={{ "--i": i } as CSSProperties}>
            <span>{ch}</span>
            <span>{ch}</span>
          </span>
        </Fragment>
      ))}
    </span>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Roll | `--dui-duration-slow` | same | same |
| Letter gap | `--dui-stagger × 0.5` | same | same |

- `--roll-line` sets the line height when the label's font needs more room.

## Accessibility

- Read out once, as the full label.
- Keyboard focus rolls it too. With reduced motion the letters swap without moving.

Tested in Chromium, Firefox and WebKit; see the [hover guide](../../../../guides/hover.md#letters-roll-up).
