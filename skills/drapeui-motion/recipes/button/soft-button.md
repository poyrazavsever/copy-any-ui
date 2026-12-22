---
name: soft-button
title: Soft button
category: button
summary: A glossy, inflated pill that squashes a little under a press, like a rubber key.
---

# Soft button

A soft, realistic button that looks inflated: a glossy pill with a highlight along the top and depth underneath. Pressing squashes it a little and dims the shine, the way a rubber key gives under a thumb.

## Use it for

- A single premium call to action.
- Not in groups of many; the depth gets heavy.

## Build it

Layered gradients make the gloss, and stacked shadows make the depth. `:active` scales it to `0.97, 0.94` in 80ms, so it squashes rather than shrinks, and the release springs back. `--soft-color` sets the body colour.

<!-- source: components/motion/soft-button.tsx -->
```tsx
import type { ButtonHTMLAttributes } from "react";

/**
 * A soft, realistic button that looks inflated: a glossy dark pill with a highlight along
 * the top and depth underneath. Pressing squashes it slightly and dims the highlight, the
 * way a rubber key gives under a thumb. Pure CSS.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-soft {
  --c: var(--soft-color, #17171a);
  position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 0.5em;
  padding: 0.85em 1.8em; border: 0; border-radius: 9999px; cursor: pointer;
  font-weight: 600; font-size: 0.95rem; color: var(--soft-text, #f5f5f7);
  background:
    radial-gradient(90% 70% at 50% 8%, rgb(255 255 255 / 0.32), transparent 52%),
    radial-gradient(70% 60% at 50% 115%, rgb(255 255 255 / 0.12), transparent 60%),
    linear-gradient(180deg, color-mix(in oklab, var(--c) 75%, white), var(--c) 55%, color-mix(in oklab, var(--c) 85%, black));
  box-shadow:
    inset 0 1px 1px rgb(255 255 255 / 0.35), inset 0 -3px 6px rgb(0 0 0 / 0.45), inset 0 0 0 1px rgb(0 0 0 / 0.5),
    0 10px 18px -8px rgb(0 0 0 / 0.55), 0 2px 3px rgb(0 0 0 / 0.25);
  transition: transform var(--dui-duration-slow, 320ms) var(--dui-ease-spring, var(--dui-ease-out, ease-out)), box-shadow var(--dui-duration-base, 200ms), filter var(--dui-duration-base, 200ms);
}
@media (hover: hover) { .drape-soft:hover { filter: brightness(1.08); } }
.drape-soft:active {
  transform: scale(0.97, 0.94); transition-duration: 80ms;
  box-shadow: inset 0 1px 1px rgb(255 255 255 / 0.15), inset 0 -1px 3px rgb(0 0 0 / 0.5), inset 0 0 0 1px rgb(0 0 0 / 0.55), 0 4px 8px -6px rgb(0 0 0 / 0.5);
}
.drape-soft:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .drape-soft { transition: box-shadow var(--dui-duration-base, 200ms); } .drape-soft:active { transform: none; } }
}
`;

export function SoftButton({
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <>
      <style href="drapeui-soft-button" precedence="drapeui">
        {css}
      </style>
      <button type={type} className={`drape-soft ${className}`} {...props} />
    </>
  );
}
```

```tsx
<SoftButton onClick={start}>Get started</SoftButton>
<SoftButton style={{ "--soft-color": "oklch(0.55 0.2 265)" }}>Book a call</SoftButton>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Release | `--dui-duration-slow` | same | same, bounces |

## Accessibility

- A focus ring shows on keyboard focus.
- With reduced motion only the shadow changes.
