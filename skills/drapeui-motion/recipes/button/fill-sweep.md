---
name: fill-sweep
title: Fill sweep
category: button
summary: An outline button whose colour fills in from the left on hover and focus, and drains out to the right.
---

# Fill sweep

An outline button whose colour fills in from the left when the pointer rests on it, the label turning light as the fill passes, and drains out to the right as the pointer leaves. Bold, and very clear about what you're about to press.

## Use it for

- Secondary calls to action on editorial and agency designs.
- Not on a primary button that's already filled.

## Build it

No JavaScript. A layer behind the label scales from 0 to 1 with `transform`, with its origin on the left going in and on the right going out. Going in is quick; draining out is slower and eases in and out, so moving fast between two buttons looks smooth rather than snapping. Hover only applies inside `@media (hover: hover)`, so a tap on a phone doesn't leave it filled. `:focus-visible` fills it too.

<!-- source: components/motion/fill-sweep.tsx -->
```tsx
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

/**
 * An outline button whose colour fills in from the left on hover and keyboard focus, and
 * drains out to the right as the pointer leaves, more slowly than it came, the label
 * switching colour as the fill passes it.
 * The fill is a layer scaled with `transform`, so the button never changes size. Pure CSS;
 * hover only on devices that can hover.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
  .drape-fill-sweep { position: relative; }
}
/* Leaving is slower than arriving (1.8×, ease-in-out), so running the pointer across a row
   of these buttons drains each one smoothly instead of snapping it empty. */
.drape-fill-sweep {
  isolation: isolate; overflow: clip;
  transition: color calc(var(--dui-duration-slow, 320ms) * 1.2) var(--dui-ease-in-out, ease-in-out) calc(var(--dui-duration-slow, 320ms) * 0.3);
}
.drape-fill-sweep::before {
  content: ""; position: absolute; inset: 0; z-index: -1;
  background: var(--fill-sweep-color, var(--primary));
  transform: scaleX(0); transform-origin: 100% 50%;
  transition: transform calc(var(--dui-duration-slow, 320ms) * 1.8) var(--dui-ease-in-out, ease-in-out);
}
@media (hover: hover) {
  .drape-fill-sweep:hover {
    color: var(--fill-sweep-text, var(--primary-foreground));
    transition: color var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out) calc(var(--dui-duration-slow, 320ms) * 0.25);
  }
  .drape-fill-sweep:hover::before {
    transform: scaleX(1); transform-origin: 0 50%;
    transition: transform var(--dui-duration-slow, 320ms) var(--dui-ease-out, ease-out);
  }
}
.drape-fill-sweep:focus-visible { color: var(--fill-sweep-text, var(--primary-foreground)); }
.drape-fill-sweep:focus-visible::before { transform: scaleX(1); transform-origin: 0 50%; }
@media (prefers-reduced-motion: reduce) {
  .drape-fill-sweep, .drape-fill-sweep::before { transition: opacity var(--dui-duration-base, 200ms), color var(--dui-duration-base, 200ms) !important; }
  .drape-fill-sweep::before { transform: none !important; opacity: 0; }
  @media (hover: hover) { .drape-fill-sweep:hover::before { opacity: 1; } }
  .drape-fill-sweep:focus-visible::before { opacity: 1; }
}
`;

export function FillSweep({
  className = "",
  variant = "outline",
  ...props
}: ComponentProps<typeof Button>) {
  return (
    <>
      <style href="drapeui-fill-sweep" precedence="drapeui">
        {css}
      </style>
      <Button variant={variant} className={`drape-fill-sweep ${className}`} {...props} />
    </>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Sweep | `--dui-duration-slow` | same | same |
| Colour | `--fill-sweep-color` (`--primary`), `--fill-sweep-text` (`--primary-foreground`) | same | same |

## Accessibility

- Check the label's contrast both ways: on the empty button and on the fill.
- With reduced motion the fill fades in instead of sweeping.
