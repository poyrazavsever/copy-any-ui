---
name: glow-border
title: Glow border
category: button
summary: A border with a bright arc of the primary colour that travels slowly around it, with a soft glow behind.
---

# Glow border

A thin border in a faint primary tint, with a brighter arc that keeps travelling around it. A blurred copy behind it gives a soft halo. It turns slowly and draws the eye without blinking.

## Use it for

- One element that is new or special: a "Try the new editor" button, a featured pricing card, an AI prompt input.
- Not on more than one element per screen, and not on things people read for a long time.

## Build it

A wrapper. It draws a ring around its child with a mask cut-out (`content-box exclude`), so the border is exactly the same width all the way round, and a blurred copy behind for the glow. Pass the child's corner `radius` so the ring follows it; the arc fades in and out evenly at both ends. With an outline `Button`, add `border-0` and `bg-background`. The angle is a registered `@property`, so the arc turns smoothly. Works in server components.

<!-- source: components/motion/glow-border.tsx -->
```tsx
import type { CSSProperties, ReactNode } from "react";

/**
 * A thin ring with a bright arc of the primary colour that travels slowly around it, plus a
 * soft glow behind. Wrap a button, an input group or a card whose background is opaque. The
 * ring is the same thickness all the way round, and the child's corners are set to match.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
  .drape-glow-border { display: inline-grid; }
  .drape-glow-border { position: relative; }
}
@property --drape-glow-angle {
  syntax: "<angle>";
  inherits: false;
  initial-value: 0deg;
}
@keyframes drape-glow-border { to { --drape-glow-angle: 360deg; } }
/* The ring is drawn outside the child, as a mask cut-out of exactly --glow-width, so it is
   the same thickness on every side and corner. The child's own corners are set to match. */
.drape-glow-border {
  --glow-color: var(--glow, var(--primary, #6366f1));
  --gw: var(--glow-width, 1.5px);
  --gr: var(--glow-radius, 0.75rem);
  isolation: isolate;
  border-radius: var(--gr);
}
.drape-glow-border > * { border-radius: var(--gr); }
.drape-glow-border::before,
.drape-glow-border::after {
  content: "";
  position: absolute;
  inset: calc(var(--gw) * -1);
  border-radius: calc(var(--gr) + var(--gw));
  pointer-events: none;
  background:
    conic-gradient(
      from var(--drape-glow-angle),
      transparent 0%,
      color-mix(in oklab, var(--glow-color) 35%, transparent) 12%,
      var(--glow-color) 22%,
      color-mix(in oklab, var(--glow-color) 35%, transparent) 32%,
      transparent 45%,
      transparent 100%
    ),
    color-mix(in oklab, var(--glow-color) 18%, var(--border, transparent));
  animation: drape-glow-border var(--glow-turn, 5s) linear infinite;
}
.drape-glow-border::before {
  z-index: 1;
  padding: var(--gw);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
}
.drape-glow-border::after {
  z-index: -1;
  filter: blur(var(--glow-blur, 12px));
  opacity: var(--glow-strength, 0.45);
}
@media (prefers-reduced-motion: reduce) {
  .drape-glow-border::before,
  .drape-glow-border::after {
    animation: none;
    --drape-glow-angle: 120deg;
  }
}
`;

interface GlowBorderProps {
  children: ReactNode;
  /** Time for one full turn, e.g. "4s". Slower reads calmer. */
  turn?: string;
  /** Border thickness, e.g. "1.5px". */
  width?: string;
  /** Corner radius, set on both the child and the ring so they match, e.g. "9999px" for a pill. */
  radius?: string;
  /** The arc's colour. Defaults to the theme's primary; on a black or white primary, pick a hue. */
  color?: string;
  /** Opacity of the soft glow behind, from 0 to 1. Use 0 for a border only. */
  strength?: number;
  className?: string;
}

export function GlowBorder({
  children,
  turn,
  color,
  width,
  radius,
  strength,
  className = "",
}: GlowBorderProps) {
  const style = {
    ...(turn ? { "--glow-turn": turn } : {}),
    ...(color ? { "--glow": color } : {}),
    ...(width ? { "--glow-width": width } : {}),
    ...(radius ? { "--glow-radius": radius } : {}),
    ...(strength !== undefined ? { "--glow-strength": strength } : {}),
  } as CSSProperties;
  return (
    <span className={`drape-glow-border ${className}`} style={style}>
      <style href="drapeui-glow-border" precedence="drapeui">
        {css}
      </style>
      {children}
    </span>
  );
}
```

```tsx
<GlowBorder>
  <Button variant="outline" className="border-transparent bg-background dark:bg-background">
    Try the new editor
  </Button>
</GlowBorder>

<GlowBorder radius="var(--radius-xl)" strength={0.3} className="block">
  <Card>…</Card>
</GlowBorder>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `turn` | `8s` | `4s` | `2.5s` |
| `width` | `1px` | `1.5px` | `2px` |
| `strength` | `0.3` | `0.55` | `0.7` |

- **Colour:** pass `color` to use an accent instead of `--primary`. On a black or white primary, pick a hue, or the arc disappears into the border.
- **Dark or neon designs:** raise `strength` and `--glow-blur` for a bigger halo. On light, minimal designs, set `strength` to `0` for a clean border only.
- **Cards:** pass the card's radius and add `className="block"`, so the wrapper fills its column.

## Accessibility

- The border is decoration only. It does not change the child's focus ring, hit area or layout.
- With reduced motion the arc stops at a fixed angle, so the border stays visible but still.
