---
name: border-draw
title: Border draw
category: hover
summary: A box whose border draws itself around the edge on hover and keyboard focus.
---

# Border draw

A box whose border draws itself around on hover or keyboard focus: the top and bottom edges sweep across, then the sides drop in.

## Use it for

- A few call-to-action cards on a quiet, square-cornered design.
- Not on rounded cards: the lines are straight, so the corners don't meet a large radius.

## Build it

No JavaScript. Four thin lines (two pseudo-elements on the box, two on an inner span) scale from 0 to 1 with `transform`, so the box never changes size. Focus uses `:focus-visible`, not `:focus-within`: a tap on a phone focuses the link inside, and with `:focus-within` the border stayed drawn after the finger lifted.

<!-- source: components/motion/border-draw.tsx -->
```tsx
import type { ElementType, ReactNode } from "react";

/**
 * A box whose border draws itself around on hover or keyboard focus: the top and bottom
 * edges sweep across, then the sides drop in. Four pseudo-lines scaled with `transform`,
 * so the box never changes size. Pure CSS; only on devices that can hover.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.cui-border-draw { position: relative; isolation: isolate; }
.cui-border-draw::before, .cui-border-draw::after,
.cui-border-draw > .cui-border-draw__v::before, .cui-border-draw > .cui-border-draw__v::after {
  content: ""; position: absolute; pointer-events: none; background: var(--border-draw-color, var(--primary));
  transition: transform var(--cui-duration-slow, 320ms) var(--cui-ease-out, ease-out);
}
.cui-border-draw::before { left: 0; top: 0; width: 100%; height: var(--border-draw-width, 2px); transform: scaleX(0); transform-origin: 0 0; }
.cui-border-draw::after { right: 0; bottom: 0; width: 100%; height: var(--border-draw-width, 2px); transform: scaleX(0); transform-origin: 100% 0; }
.cui-border-draw > .cui-border-draw__v { position: absolute; inset: 0; pointer-events: none; }
.cui-border-draw > .cui-border-draw__v::before { right: 0; top: 0; height: 100%; width: var(--border-draw-width, 2px); transform: scaleY(0); transform-origin: 0 0; transition-delay: calc(var(--cui-duration-slow, 320ms) * 0.6); }
.cui-border-draw > .cui-border-draw__v::after { left: 0; bottom: 0; height: 100%; width: var(--border-draw-width, 2px); transform: scaleY(0); transform-origin: 0 100%; transition-delay: calc(var(--cui-duration-slow, 320ms) * 0.6); }
@media (hover: hover) {
  .cui-border-draw:hover::before, .cui-border-draw:hover::after { transform: scaleX(1); }
  .cui-border-draw:hover > .cui-border-draw__v::before, .cui-border-draw:hover > .cui-border-draw__v::after { transform: scaleY(1); }
}
/* Keyboard focus only (:focus-visible), not :focus-within: a tap on a phone focuses the
   link inside, and the border would stay drawn after the finger lifts. */
.cui-border-draw:is(:focus-visible, :has(:focus-visible))::before,
.cui-border-draw:is(:focus-visible, :has(:focus-visible))::after { transform: scaleX(1); }
.cui-border-draw:is(:focus-visible, :has(:focus-visible)) > .cui-border-draw__v::before,
.cui-border-draw:is(:focus-visible, :has(:focus-visible)) > .cui-border-draw__v::after { transform: scaleY(1); }
@media (prefers-reduced-motion: reduce) {
  .cui-border-draw::before, .cui-border-draw::after,
  .cui-border-draw > .cui-border-draw__v::before, .cui-border-draw > .cui-border-draw__v::after { transition: none; }
}
}
`;

export function BorderDraw({
  children,
  as: Tag = "div",
  className = "",
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
}) {
  return (
    <Tag className={`cui-border-draw ${className}`}>
      <style href="copy-any-ui-border-draw" precedence="copy-any-ui">
        {css}
      </style>
      <span aria-hidden className="cui-border-draw__v" />
      {children}
    </Tag>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Draw | `--cui-duration-slow` | same | same |
| Line | `--border-draw-width` 2px, `--border-draw-color` `--primary` | same | same |

## Accessibility

- Keyboard focus draws it too.
- With reduced motion the border appears at once.

Tested in Chromium, Firefox and WebKit.
