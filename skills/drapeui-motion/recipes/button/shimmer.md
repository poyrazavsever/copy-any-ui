---
name: shimmer
title: Shimmer
category: button
summary: A primary button with a diagonal sheen that sweeps across it every few seconds and on hover.
---

# Shimmer

A soft diagonal band of light crosses the button now and then, and once more when the pointer arrives or the button gets keyboard focus. Between sweeps the button is still.

## Use it for

- One button that should catch the eye without moving: "Upgrade", "Try Pro", "Claim offer".
- Not for every primary button. Two shimmering buttons on a screen compete; pick one.
- Not for buttons people press over and over, like "Save" in an editor.

## Build it

It renders the project's own `Button` and adds one class, so every variant and size still works. The sheen is a pseudo-element drawn in the text colour, so it shows on light and dark themes. Works in server components.

<!-- source: components/motion/shimmer.tsx -->
```tsx
import type { ComponentProps, CSSProperties } from "react";
import { Button } from "@/components/ui/button";

/**
 * A primary button with a diagonal sheen that sweeps across it every few seconds,
 * and once more on hover. The sheen uses the button's text colour, so it shows in light and dark.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-shimmer-idle {
  0% { transform: translateX(-100%); }
  28%, 100% { transform: translateX(100%); }
}
@keyframes drape-shimmer-hover {
  from { transform: translateX(-100%); }
  to { transform: translateX(100%); }
}
.drape-shimmer {
  position: relative;
  overflow: hidden;
  isolation: isolate;
}
.drape-shimmer::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(
    105deg,
    transparent 38%,
    color-mix(in oklab, currentColor var(--shimmer-strength, 35%), transparent) 50%,
    transparent 62%
  );
  transform: translateX(-100%);
  animation: drape-shimmer-idle var(--shimmer-every, 3.2s) var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1))
    var(--shimmer-delay, 0.6s) infinite;
}
.drape-shimmer:hover::after,
.drape-shimmer:focus-visible::after {
  animation: drape-shimmer-hover calc(var(--dui-duration-slow, 400ms) * 2)
    var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1)) both;
}
@media (prefers-reduced-motion: reduce) {
  .drape-shimmer::after {
    animation: none;
    opacity: 0;
  }
}
}
`;

type ShimmerProps = Omit<ComponentProps<typeof Button>, "style"> & {
  style?: CSSProperties;
  /** Time between sweeps when idle, e.g. "3.2s". */
  every?: string;
  /** How bright the sheen is, as a percentage of the text colour. */
  strength?: string;
};

export function Shimmer({ every, strength, className = "", style, ...props }: ShimmerProps) {
  const vars = {
    ...(every ? { "--shimmer-every": every } : {}),
    ...(strength ? { "--shimmer-strength": strength } : {}),
    ...style,
  } as CSSProperties;
  return (
    <>
      <style href="drapeui-shimmer" precedence="drapeui">
        {css}
      </style>
      <Button className={`drape-shimmer ${className}`} style={vars} {...props} />
    </>
  );
}
```

```tsx
<Shimmer size="lg">
  Upgrade to Pro
</Shimmer>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `every` | `5s` | `3.2s` | `2.4s` |
| `strength` | `20%` | `35%` | `45%` |

- **Timing:** the hover sweep lasts twice `--dui-duration-slow` and uses `--dui-ease-out`.
- **Luxury or editorial designs:** use a long `every` and a low `strength`, so it reads as light on a surface.
- **Outline or ghost buttons:** the sheen takes the text colour, so lower `strength` to keep the label readable.

## Accessibility

- The sheen is decoration only. It does not change the label, the hit area or the layout.
- With reduced motion the sheen is hidden and the button is a plain button.
