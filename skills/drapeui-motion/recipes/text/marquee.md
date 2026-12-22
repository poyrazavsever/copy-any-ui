---
name: marquee
title: Marquee
category: text
summary: A row of words or logos that scrolls sideways forever, with a pause button, pausing on hover and focus.
---

# Marquee

A row of names or logos that scrolls sideways forever and fades out at the edges. The classic "trusted by" strip.

## Use it for

- Customer logos, press mentions, a strip of skills or tags.
- Not for anything people need to read or click to continue.

## Build it

The items are rendered twice in a track that slides by half its width, so the loop has no seam. The second copy is `aria-hidden` and `inert`, so screen readers and Tab only meet the items once. It pauses while the pointer rests on it and while anything inside has keyboard focus, and it has its own pause button, because anything that moves on its own for more than five seconds needs one. The view has `min-width: 0`; without it the track's full width leaks out and the page scrolls sideways on a phone.

<!-- source: components/motion/marquee.tsx -->
```tsx
"use client";

import { Pause, Play } from "lucide-react";
import { type ReactNode, useState } from "react";

/**
 * A row of words or logos that scrolls sideways forever, fading out at the edges. It pauses
 * while the pointer rests on it and while anything inside has keyboard focus, and it has
 * its own pause button, because anything that moves for more than five seconds needs one.
 * The repeated copy is hidden from screen readers. With reduced motion it doesn't move:
 * the row scrolls by hand instead.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
  .drape-marquee { display: flex; }
  .drape-marquee { position: relative; }
  .drape-marquee-track { display: flex; }
}
@keyframes drape-marquee { to { transform: translateX(-50%); } }
.drape-marquee { align-items: center; gap: 0.75rem; }
.drape-marquee-view { overflow: clip; flex: 1; min-width: 0;
  -webkit-mask: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
  mask: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent); }
.drape-marquee-track { width: max-content;
  animation: drape-marquee var(--marquee-duration, 30s) linear infinite; }
.drape-marquee-track > * { display: flex; gap: var(--marquee-gap, 3rem); padding-inline-end: var(--marquee-gap, 3rem); flex: none; }
.drape-marquee[data-paused] .drape-marquee-track,
.drape-marquee:has(:focus-visible) .drape-marquee-track { animation-play-state: paused; }
@media (hover: hover) { .drape-marquee-view:hover .drape-marquee-track { animation-play-state: paused; } }
@media (prefers-reduced-motion: reduce) {
  .drape-marquee-view { overflow-x: auto; -webkit-mask: none; mask: none; }
  .drape-marquee-track { animation: none; }
  .drape-marquee-track > [aria-hidden], .drape-marquee-toggle { display: none; }
}
`;

export function Marquee({
  children,
  label,
  duration,
  className = "",
}: {
  children: ReactNode;
  /** What the row is, for the pause button: "Customer logos". */
  label: string;
  /** One full loop, as a CSS time. Longer reads calmer. */
  duration?: string;
  className?: string;
}) {
  const [paused, setPaused] = useState(false);
  return (
    <div
      className={`drape-marquee ${className}`}
      data-paused={paused ? "" : undefined}
      style={duration ? ({ "--marquee-duration": duration } as React.CSSProperties) : undefined}
    >
      <style href="drapeui-marquee" precedence="drapeui">
        {css}
      </style>
      <div className="drape-marquee-view">
        <div className="drape-marquee-track">
          <div>{children}</div>
          <div aria-hidden inert>
            {children}
          </div>
        </div>
      </div>
      <button
        type="button"
        className="drape-marquee-toggle inline-flex size-8 flex-none items-center justify-center rounded-full border bg-background text-muted-foreground hover:text-foreground"
        aria-label={`Pause ${label}`}
        aria-pressed={paused}
        onClick={() => setPaused((p) => !p)}
      >
        {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
      </button>
    </div>
  );
}
```

```tsx
<Marquee label="customer logos">
  {logos.map((l) => <Logo key={l.name} {...l} />)}
</Marquee>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `duration` | `45s` | `30s` | `20s` |
| `--marquee-gap` | `4rem` | `3rem` | `2rem` |

- The slower it moves, the calmer the page.

## Accessibility

- A pause button with `aria-pressed`, and it pauses on focus.
- With reduced motion it doesn't move; the row scrolls by hand instead.
