---
name: mesh-gradient
title: Mesh gradient
category: background
summary: Four colours drifting slowly around each other behind a hero, on loops that never line up.
---

# Mesh gradient

Four soft pools of colour sit behind a hero and drift around each other, like light through coloured glass. Each moves on a loop of a different length, so the mix never repeats exactly.

## Use it for

- A hero or a launch section that should feel warm and alive without any shape moving.
- Not behind long text, and not as a page-wide background: it's one moment, at the top.

## Build it

CSS only, so it works in server components. Four radial gradients on one layer, each centred on two registered custom properties (`@property`), so the browser can animate the centres smoothly. The loops last 0.9, 1, 1.15 and 1.3 × the period. Only the paint of that one layer changes; nothing is laid out again. With reduced motion it holds still.

Grey body text loses contrast over colour: in the lab, muted paragraph text measured 4.74 over white but 3.1 over this mesh, below the 4.5 that body text needs. Over a mesh, use your full text colour (or close to it) for paragraphs.

<!-- source: components/motion/mesh-gradient.tsx -->
```tsx
import type { CSSProperties } from "react";

/**
 * A soft mesh of four colours that drift slowly around each other, like light through
 * coloured glass. Each colour is a radial gradient whose centre moves on its own slow loop,
 * so the mix never repeats exactly. Only the paint changes, on one layer. Put it behind a
 * hero, absolutely positioned. Works in server components.
 */
const css = `
@property --mg-x1 { syntax: "<percentage>"; inherits: false; initial-value: 15%; }
@property --mg-y1 { syntax: "<percentage>"; inherits: false; initial-value: 20%; }
@property --mg-x2 { syntax: "<percentage>"; inherits: false; initial-value: 85%; }
@property --mg-y2 { syntax: "<percentage>"; inherits: false; initial-value: 25%; }
@property --mg-x3 { syntax: "<percentage>"; inherits: false; initial-value: 75%; }
@property --mg-y3 { syntax: "<percentage>"; inherits: false; initial-value: 85%; }
@property --mg-x4 { syntax: "<percentage>"; inherits: false; initial-value: 20%; }
@property --mg-y4 { syntax: "<percentage>"; inherits: false; initial-value: 80%; }
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-mg-1 { 50% { --mg-x1: 40%; --mg-y1: 45%; } }
@keyframes drape-mg-2 { 50% { --mg-x2: 60%; --mg-y2: 10%; } }
@keyframes drape-mg-3 { 50% { --mg-x3: 90%; --mg-y3: 55%; } }
@keyframes drape-mg-4 { 50% { --mg-x4: 45%; --mg-y4: 95%; } }
.drape-mesh {
  position: absolute; inset: 0; z-index: -1; pointer-events: none;
  opacity: var(--mg-opacity, 0.7);
  background:
    radial-gradient(40% 50% at var(--mg-x1) var(--mg-y1), var(--mg-a), transparent 70%),
    radial-gradient(45% 50% at var(--mg-x2) var(--mg-y2), var(--mg-b), transparent 70%),
    radial-gradient(45% 55% at var(--mg-x3) var(--mg-y3), var(--mg-c), transparent 70%),
    radial-gradient(40% 50% at var(--mg-x4) var(--mg-y4), var(--mg-d), transparent 70%);
  animation:
    drape-mg-1 calc(var(--mg-period, 20s) * 1) ease-in-out infinite,
    drape-mg-2 calc(var(--mg-period, 20s) * 1.3) ease-in-out infinite,
    drape-mg-3 calc(var(--mg-period, 20s) * 0.9) ease-in-out infinite,
    drape-mg-4 calc(var(--mg-period, 20s) * 1.15) ease-in-out infinite;
}
@media (prefers-reduced-motion: reduce) {
  .drape-mesh { animation: none; }
}
}
`;

interface MeshGradientProps {
  /** Four colours. Defaults to the theme's primary and chart colours. */
  colors?: [string, string, string, string];
  /** How long the slowest loop takes, e.g. "30s". Slower is calmer. */
  period?: string;
  opacity?: number;
  className?: string;
}

export function MeshGradient({ colors, period, opacity, className = "" }: MeshGradientProps) {
  const [a, b, c, d] = colors ?? [
    "var(--primary)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
  ];
  const style = {
    "--mg-a": a,
    "--mg-b": b,
    "--mg-c": c,
    "--mg-d": d,
    ...(period ? { "--mg-period": period } : {}),
    ...(opacity !== undefined ? { "--mg-opacity": opacity } : {}),
  } as CSSProperties;
  return (
    <div aria-hidden className={`drape-mesh ${className}`} style={style}>
      <style href="drapeui-mesh-gradient" precedence="drapeui">
        {css}
      </style>
    </div>
  );
}
```

```tsx
<section className="relative isolate overflow-hidden">
  <MeshGradient period="24s" opacity={0.55} />
  <h1>…</h1>
  <p className="text-foreground/85">…</p>
</section>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `period` | `32s` | `20s` | `12s` |
| `opacity` | `0.35` | `0.55` | `0.7` |

- **Colours:** the defaults are the theme's primary and chart colours. On a black-and-white theme pass real hues, or it's a grey fog.

## Accessibility

- It's decoration (`aria-hidden`) and never takes the pointer.
- With reduced motion it holds still.
- Check the text over it at its strongest point, not its average.
