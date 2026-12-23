---
name: flip
title: Flip
category: card
summary: A fixed-size card that turns over on click, Enter or Space to show its back.
---

# Flip

The card turns over in 3D when clicked or activated from the keyboard, and shows a second face on the back. Clicking again turns it back.

## Use it for

- Team members (photo on the front, a short bio on the back), flash cards, "guess the answer" cards, before and after.
- A short piece of extra detail that would clutter the front.
- Not for important content that people must see, and not for anything with links or buttons on it: the whole card is one button. Not for cards that change size; the flip needs a fixed width and height.

## Build it

The card is a `<button>` with `aria-pressed`, so it gets keyboard support for free. Both faces sit on top of each other; the back is pre-turned and hidden from behind with `backface-visibility`. Because it is a button, the faces must be text and images inside `<span>`s, not `div`s, links or buttons. Style the faces like the project's `Card` (`bg-card ring-1 ring-foreground/10`).

<!-- source: components/motion/flip.tsx -->
```tsx
"use client";

import { type CSSProperties, type ReactNode, useState } from "react";

/**
 * A fixed-size card that turns over on click, Enter or Space to show its back. It is a
 * toggle button, so screen readers hear the face that is showing and whether it is pressed.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.cui-flip-inner {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform var(--cui-duration-slow, 420ms)
    var(--cui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1));
}
.cui-flip[aria-pressed="true"] .cui-flip-inner {
  transform: var(--flip-turn);
}
.cui-flip-face {
  position: absolute;
  inset: 0;
  display: block;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
.cui-flip-back {
  transform: var(--flip-turn);
}
/* Reduced motion: no turning, the faces cross-fade instead. */
@media (prefers-reduced-motion: reduce) {
  .cui-flip .cui-flip-inner,
  .cui-flip .cui-flip-back {
    transform: none;
  }
  .cui-flip-face {
    transition: opacity var(--cui-duration-base, 200ms) var(--cui-ease-out, cubic-bezier(0.2, 0, 0, 1));
  }
  .cui-flip-back,
  .cui-flip[aria-pressed="true"] .cui-flip-front {
    opacity: 0;
  }
  .cui-flip[aria-pressed="true"] .cui-flip-back {
    opacity: 1;
  }
}
}
`;

interface FlipProps {
  /** What shows first. Text and images only: no links or buttons inside. */
  front: ReactNode;
  /** What shows after the flip. Same rule as `front`. */
  back: ReactNode;
  /** Size and shape of the card. It must have a fixed width and height. */
  className?: string;
  /** Turn around the vertical (y) or horizontal (x) axis. */
  axis?: "x" | "y";
  /** Distance to the viewer in px. Smaller is more dramatic. */
  perspective?: number;
}

export function Flip({
  front,
  back,
  className = "h-48 w-72 rounded-xl",
  axis = "y",
  perspective = 1000,
}: FlipProps) {
  const [flipped, setFlipped] = useState(false);
  const style = {
    perspective,
    "--flip-turn": axis === "y" ? "rotateY(180deg)" : "rotateX(180deg)",
  } as CSSProperties;

  return (
    <button
      type="button"
      aria-pressed={flipped}
      onClick={() => setFlipped(!flipped)}
      className={`cui-flip block cursor-pointer text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${className}`}
      style={style}
    >
      <style href="copy-any-ui-flip" precedence="copy-any-ui">
        {css}
      </style>
      <span className="cui-flip-inner rounded-[inherit]">
        {/* Only the face that shows is read out. */}
        <span aria-hidden={flipped} className="cui-flip-face cui-flip-front rounded-[inherit]">
          {front}
        </span>
        <span aria-hidden={!flipped} className="cui-flip-face cui-flip-back rounded-[inherit]">
          {back}
        </span>
      </span>
    </button>
  );
}
```

```tsx
<Flip
  className="h-48 w-72 rounded-xl"
  front={<span className="flex size-full items-center justify-center rounded-[inherit] bg-card ring-1 ring-foreground/10">Ada Kaya</span>}
  back={<span className="flex size-full items-center p-6 rounded-[inherit] bg-primary text-primary-foreground">Design engineer</span>}
/>
```

Tell people it flips, with a small "Click to flip" line or an icon on the front.

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `axis` | `"y"` | `"y"` | `"x"` |
| `perspective` (px) | `1600` | `1000` | `700` |

- **Timing:** the turn uses `--cui-duration-slow` and `--cui-ease-spring`, so springy designs overshoot and rock back, and calm ones turn and stop.
- **Playful designs:** give the back a strong brand colour so the turn feels like a reveal.
- **Minimal designs:** keep both faces close in colour and use a large `perspective`, so the turn is subtle.

## Accessibility

- It is a toggle button: screen readers hear the face that is showing and whether it is pressed. The hidden face is `aria-hidden`.
- With reduced motion the faces cross-fade instead of turning.
- Keep the focus ring; it is the only sign of keyboard focus.
