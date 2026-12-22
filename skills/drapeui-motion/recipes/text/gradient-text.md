---
name: gradient-text
title: Gradient text
category: text
summary: Text painted with a gradient of the theme's colours that drifts slowly through the letters.
---

# Gradient text

A word or two painted with a gradient that drifts slowly through the letters. Only the paint moves. It suits one key word in a hero headline.

## Use it for

- One word in a hero headline.
- Not for body text, and not on more than one place per screen.

## Build it

`background-clip: text` with a gradient twice the width of the text, animated through `background-position`. Nothing moves in the layout. The colours default to the theme's primary and chart colours; on a monochrome theme, set `--gt-a`, `--gt-b` and `--gt-c` to real hues or it reads as plain grey.

<!-- source: components/motion/gradient-text.tsx -->
```tsx
import type { ElementType, ReactNode } from "react";

/**
 * Text painted with a gradient of the theme's colours that drifts slowly through the
 * letters. Only the paint moves; the text never does. Keep it to a few words of display
 * type: every colour in the gradient has to pass contrast against the background.
 * With reduced motion the gradient holds still.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-gradient-text { to { background-position: 200% 50%; } }
.drape-gradient-text {
  background: linear-gradient(90deg, var(--gt-a, var(--primary)), var(--gt-b, var(--chart-2)), var(--gt-c, var(--chart-4)), var(--gt-a, var(--primary))) 0% 50% / 200% 100%;
  -webkit-background-clip: text; background-clip: text; color: transparent;
  animation: drape-gradient-text var(--gt-period, 8s) linear infinite;
}
@media (prefers-reduced-motion: reduce) { .drape-gradient-text { animation: none; } }
}
`;

export function GradientText({
  children,
  as: Tag = "span",
  period,
  className = "",
}: {
  children: ReactNode;
  as?: ElementType;
  /** One full drift, as a CSS time. Slower reads calmer. */
  period?: string;
  className?: string;
}) {
  return (
    <Tag
      className={`drape-gradient-text ${className}`}
      style={period ? ({ "--gt-period": period } as React.CSSProperties) : undefined}
    >
      <style href="drapeui-gradient-text" precedence="drapeui">
        {css}
      </style>
      {children}
    </Tag>
  );
}
```

```tsx
Design that <GradientText>moves</GradientText>
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `period` | `12s` | `8s` | `6s` |

- Every colour in the gradient must pass contrast against the background, not just the average.

## Accessibility

- The text is real text; screen readers read it normally.
- With reduced motion the gradient holds still.
