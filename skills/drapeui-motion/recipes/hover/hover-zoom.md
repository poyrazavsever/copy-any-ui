---
name: hover-zoom
title: Hover zoom
category: hover
summary: A picture that slowly pushes in inside its frame on hover and focus, optionally from black and white to colour.
---

# Hover zoom

A picture that slowly pushes in inside its frame when the pointer rests on its card, or when the card has keyboard focus. Optionally it waits in black and white and colours in.

## Use it for

- Project, product and article cards with a picture.
- Not as the only sign that a card is clickable: give the card a title and a clear link.

## Build it

No JavaScript. The frame clips (`overflow: clip`) and the picture inside scales to 1.06, so the card never changes size. The push is slow on purpose (twice `--dui-duration-slow`): fast zooms feel like a jolt. `mono` starts the picture in grayscale; on touch screens it's in colour from the start, since there's no hover to colour it in.

<!-- source: components/motion/hover-zoom.tsx -->
```tsx
import type { ReactNode } from "react";

/**
 * An image that slowly pushes in inside its frame when the pointer rests on it, or when
 * the link around it, or any link in its card, has keyboard focus. Optionally it starts in black and white and
 * colours in. The frame clips, so the layout never moves. Pure CSS; only on devices that
 * can hover, so touch screens show the image as it is.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
  .drape-hover-zoom { display: block; }
}
.drape-hover-zoom { overflow: clip; border-radius: inherit; }
.drape-hover-zoom > * {
  display: block;
  transition:
    transform calc(var(--dui-duration-slow, 320ms) * 2) var(--dui-ease-out, ease-out),
    filter calc(var(--dui-duration-slow, 320ms) * 2) var(--dui-ease-out, ease-out);
}
.drape-hover-zoom[data-mono] > * { filter: grayscale(1); }
@media (hover: hover) {
  :hover > .drape-hover-zoom > *, .drape-hover-zoom:hover > * { transform: scale(var(--zoom, 1.06)); filter: none; }
}
/* Keyboard focus on the link around it, or on a link elsewhere in the same card. */
:focus-visible > .drape-hover-zoom > *, :has(:focus-visible) > .drape-hover-zoom > * { transform: scale(var(--zoom, 1.06)); filter: none; }
@media (hover: none) {
  .drape-hover-zoom[data-mono] > * { filter: none; }
}
@media (prefers-reduced-motion: reduce) {
  .drape-hover-zoom > * { transition: filter var(--dui-duration-base, 200ms); }
  :hover > .drape-hover-zoom > *, .drape-hover-zoom:hover > *, :focus-visible > .drape-hover-zoom > *, :has(:focus-visible) > .drape-hover-zoom > * { transform: none; }
}
`;

export function HoverZoom({
  children,
  mono = false,
  className = "",
}: {
  children: ReactNode;
  /** Start in black and white and colour in on hover. Always in colour on touch screens. */
  mono?: boolean;
  className?: string;
}) {
  return (
    <span data-mono={mono || undefined} className={`drape-hover-zoom ${className}`}>
      <style href="drapeui-hover-zoom" precedence="drapeui">
        {css}
      </style>
      {children}
    </span>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Zoom | `--zoom`, 1.04 | 1.06 | 1.08 |
| Length | `--dui-duration-slow × 2` | same | same |

## Accessibility

- Keyboard focus on the link around it does the same.
- With reduced motion the picture doesn't scale; the colour still changes, as a plain fade.

Tested in Chromium, Firefox and WebKit; see the [hover guide](../../../../guides/hover.md#picture-pushes-in).
