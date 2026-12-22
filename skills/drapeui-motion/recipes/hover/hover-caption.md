---
name: hover-caption
title: Hover caption
category: hover
summary: A picture whose caption slides up over its lower edge on hover and focus, and is always shown on touch screens.
---

# Hover caption

A picture whose caption slides up over its lower edge when the pointer rests on it. On touch screens the caption is always shown, and keyboard focus shows it too, so the words are never out of reach.

## Use it for

- Galleries and portfolio grids where the picture should speak first.
- Not for information people need to choose: put that under the picture, always visible.

## Build it

No JavaScript. The caption sits over the picture, moved below its edge and faded out; the figure clips it. Hover (inside `@media (hover: hover)`), keyboard focus inside the figure, or focus on a link wrapped around it bring it up. With `@media (hover: none)` it's simply shown.

<!-- source: components/motion/hover-caption.tsx -->
```tsx
import type { CSSProperties, ReactNode } from "react";

/**
 * A picture whose caption slides up over its lower edge on hover, or while anything inside
 * has keyboard focus (or the link around it does). On touch screens, where nothing can hover, the caption is always
 * shown, so the words are never out of reach. Pure CSS.
 *
 * The corners are cut with clip-path, not overflow and border-radius: those clip the picture and the
 * caption one at a time, and the picture then shows as a thin dark line around the caption's rounded
 * corners. clip-path cuts the figure as one piece.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-hover-caption {
  position: relative; display: block;
  clip-path: inset(0 round var(--drape-hover-caption-radius, 0px));
}
.drape-hover-caption__text {
  position: absolute; inset: auto 0 0 0;
  transform: translateY(100%);
  opacity: 0;
  transition:
    transform var(--dui-duration-slow, 320ms) var(--dui-ease-out, ease-out),
    opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out);
}
@media (hover: hover) {
  .drape-hover-caption:hover .drape-hover-caption__text { transform: none; opacity: 1; }
}
/* Keyboard focus inside it, or on a link wrapped around it. */
.drape-hover-caption:has(:focus-visible) .drape-hover-caption__text,
:focus-visible > .drape-hover-caption .drape-hover-caption__text { transform: none; opacity: 1; }
@media (hover: none) {
  .drape-hover-caption__text { transform: none; opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .drape-hover-caption__text { transition: opacity var(--dui-duration-base, 200ms); transform: none; }
}
}
`;

export function HoverCaption({
  children,
  caption,
  radius = "0px",
  className = "",
}: {
  children: ReactNode;
  /** The caption. Keep it short: a title and a line. */
  caption: ReactNode;
  /** How round the corners are, as a CSS length, e.g. `var(--radius-2xl)`. */
  radius?: string;
  className?: string;
}) {
  return (
    <figure
      className={`drape-hover-caption ${className}`}
      style={{ "--drape-hover-caption-radius": radius } as CSSProperties}
    >
      <style href="drapeui-hover-caption" precedence="drapeui">
        {css}
      </style>
      {children}
      <figcaption data-reveal className="drape-hover-caption__text">
        {caption}
      </figcaption>
    </figure>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Slide | `--dui-duration-slow` | same | same |

- Give the caption its own background (a blurred panel works) so it reads over any picture.
- Round the corners with `radius` (e.g. `var(--radius-2xl)`), not a `rounded-*` class: the figure is cut with `clip-path` as one piece, so no thin line of the picture shows around the caption's corners.

## Accessibility

- The caption is a real `figcaption` and is always in the page, so screen readers read it whether or not it's shown.
- Keyboard focus shows it. With reduced motion it fades without sliding.

Tested in Chromium, Firefox and WebKit; see the [hover guide](../../../../guides/hover.md#caption-slides-up).
