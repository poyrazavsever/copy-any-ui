---
name: aurora
title: Aurora
category: background
summary: Soft blobs of the theme's colours drifting slowly behind a hero.
---

# Aurora

Three large, soft patches of colour drift and turn slowly behind the content. They overlap and shift, so the background never looks the same twice, but nothing draws the eye.

## Use it for

- Behind a landing-page hero, a sign-up panel or an empty state.
- Not behind dense text, data or forms. Not on more than one section per page.

## Build it

Each blob is a `radial-gradient` that fades to transparent, so it looks blurred without a blur filter. Only `transform` animates, which keeps it cheap. Works in server components.

The parent needs `relative isolate overflow-hidden`; the layer sits behind the parent's content.

<!-- source: components/motion/aurora.tsx -->
```tsx
import type { CSSProperties } from "react";

/**
 * Soft blobs of colour drifting slowly behind a hero. Each blob is a radial gradient that
 * fades to transparent, so it looks blurred without a blur filter, and only `transform`
 * animates. Put it inside a `relative isolate overflow-hidden` parent.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-aurora-a {
  50% { transform: translate3d(18%, 12%, 0) scale(1.15) rotate(25deg); }
}
@keyframes drape-aurora-b {
  50% { transform: translate3d(-16%, -10%, 0) scale(0.9) rotate(-20deg); }
}
@keyframes drape-aurora-c {
  50% { transform: translate3d(10%, -16%, 0) scale(1.2) rotate(15deg); }
}
.drape-aurora > span {
  position: absolute;
  width: var(--aurora-size, 70%);
  aspect-ratio: 1.4;
  border-radius: 9999px;
  background: radial-gradient(closest-side, var(--blob), transparent);
  will-change: transform;
  animation: var(--name) calc(var(--aurora-duration, 18s) * var(--k)) ease-in-out infinite;
}
@media (prefers-reduced-motion: reduce) {
  .drape-aurora > span {
    animation: none;
  }
}
}
`;

const blobs: Array<{ name: string; k: number; place: CSSProperties }> = [
  { name: "drape-aurora-a", k: 1, place: { left: "-15%", top: "-30%" } },
  { name: "drape-aurora-b", k: 1.3, place: { right: "-20%", top: "0%" } },
  { name: "drape-aurora-c", k: 1.6, place: { left: "15%", bottom: "-45%" } },
];

interface AuroraProps {
  /** Up to three colours. Theme variables work best. */
  colors?: string[];
  /** How strong the colour is, from 0 to 1. */
  opacity?: number;
  /** Length of one drift cycle, e.g. "18s". Longer feels calmer. */
  duration?: string;
  /** Blob width relative to the container, e.g. "70%". */
  size?: string;
  className?: string;
}

export function Aurora({
  colors = ["var(--primary)", "var(--chart-2)", "var(--chart-4)"],
  opacity = 0.35,
  duration,
  size,
  className = "",
}: AuroraProps) {
  const style = {
    opacity,
    ...(duration ? { "--aurora-duration": duration } : {}),
    ...(size ? { "--aurora-size": size } : {}),
  } as CSSProperties;

  return (
    <div
      aria-hidden
      className={`drape-aurora pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}
      style={style}
    >
      <style href="drapeui-aurora" precedence="drapeui">
        {css}
      </style>
      {blobs.map((b, i) => (
        <span
          key={b.name}
          style={
            {
              ...b.place,
              "--name": b.name,
              "--k": b.k,
              "--blob": colors[i % colors.length],
              animationDelay: `calc(var(--aurora-duration, 18s) * ${-0.3 * i})`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
```

```tsx
<section className="relative isolate overflow-hidden py-32">
  <Aurora />
  <h1>Your product, in one line</h1>
</section>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `duration` | `28s` | `18s` | `10s` |
| `opacity` | `0.2` | `0.35` | `0.5` |
| `size` | `80%` | `70%` | `55%` |

- **Colours:** the defaults are `--primary`, `--chart-2` and `--chart-4`. Pass colours that sit close together in hue for calm designs, and further apart for playful ones.
- **Dark designs:** raise `opacity`; colour glows more on dark backgrounds.
- **Add texture:** a [grain](grain.md) layer on top stops the gradients from banding.

## Accessibility

- With reduced motion the blobs stay still, and the colour stays.
- Check text contrast over the brightest blob, not just the plain background.
