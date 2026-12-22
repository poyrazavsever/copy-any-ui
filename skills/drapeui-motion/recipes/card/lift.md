---
name: lift
title: Lift
category: card
summary: A card that rises a little, grows a touch and casts a deeper shadow on hover or keyboard focus.
---

# Lift

On hover, or when something inside it has keyboard focus, the card rises a few pixels, grows very slightly and casts a softer, deeper shadow. When the pointer leaves, it settles back. It is the cheapest and most broadly useful card response.

## Use it for

- Any card that is a link: blog posts, projects, products, docs entries.
- Grids where every card is clickable and you want to show which one the pointer is on.
- Not for cards that aren't clickable; a lift promises a click. Not for cards inside dense tables or lists.

## Build it

A wrapper, CSS only, so it works in server components. The shadow sits on its own layer and only its opacity animates, so the browser never repaints the shadow. Hover is limited to devices with a real pointer, so taps don't leave cards stuck up.

<!-- source: components/motion/lift.tsx -->
```tsx
import type { CSSProperties, ReactNode } from "react";

/**
 * Lifts its child a little on hover or keyboard focus: it rises, grows a touch and casts a
 * deeper, softer shadow. Wrap a card with it. Works in server components.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-lift {
  position: relative;
  isolation: isolate;
  transition: transform var(--dui-duration-base, 200ms) var(--dui-ease-out, cubic-bezier(0.2, 0, 0, 1));
}
/* The shadow lives on its own layer, so only its opacity animates. */
.drape-lift::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  box-shadow: var(--lift-shadow);
  opacity: 0;
  transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, cubic-bezier(0.2, 0, 0, 1));
}
.drape-lift:focus-within {
  transform: translateY(calc(var(--lift-distance, 6px) * -1)) scale(var(--lift-scale, 1.01));
}
.drape-lift:focus-within::before {
  opacity: 1;
}
/* Hover only where there is a real pointer, so taps don't leave cards stuck up. */
@media (hover: hover) {
  .drape-lift:hover {
    transform: translateY(calc(var(--lift-distance, 6px) * -1)) scale(var(--lift-scale, 1.01));
  }
  .drape-lift:hover::before {
    opacity: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .drape-lift,
  .drape-lift:hover,
  .drape-lift:focus-within {
    transform: none;
  }
}
}
`;

interface LiftProps {
  children: ReactNode;
  /** Applied to the wrapper. Match the card's corner radius so the shadow fits. */
  className?: string;
  /** How far it rises, in px. */
  distance?: number;
  /** Scale while lifted. 1 turns growth off. */
  scale?: number;
  /** The raised shadow, any CSS box-shadow. */
  shadow?: string;
}

export function Lift({
  children,
  className = "rounded-xl",
  distance = 6,
  scale = 1.01,
  shadow = "0 12px 32px -8px rgb(0 0 0 / 0.18), 0 4px 8px -4px rgb(0 0 0 / 0.08)",
}: LiftProps) {
  const style = {
    "--lift-distance": `${distance}px`,
    "--lift-scale": scale,
    "--lift-shadow": shadow,
  } as CSSProperties;

  return (
    <div className={`drape-lift ${className}`} style={style}>
      <style href="drapeui-lift" precedence="drapeui">
        {css}
      </style>
      {children}
    </div>
  );
}
```

For a card that is one big link, don't wrap the whole card in `<a>`. Put the link on the title and stretch it over the card with `::after`. The card stays readable to screen readers, and other links inside can sit above it with `relative z-10`.

```tsx
<Lift>
  <Card className="relative has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-ring/50">
    <CardHeader>
      <CardTitle>
        <a href="/blog/motion-tokens" className="outline-none after:absolute after:inset-0">
          Designing with motion tokens
        </a>
      </CardTitle>
      <CardDescription>Guide · 4 min read</CardDescription>
    </CardHeader>
  </Card>
</Lift>
```

Give `className` the same corner radius as the card (`rounded-xl` by default), so the shadow follows its corners.

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `distance` (px) | `3` | `6` | `10` |
| `scale` | `1` | `1.01` | `1.03` |
| `shadow` | `0 8px 24px -10px rgb(0 0 0 / 0.12)` | the default | `0 18px 40px -12px rgb(0 0 0 / 0.25)` |

- **Timing:** rise and fall use `--dui-duration-base` and `--dui-ease-out`. For a springy design, swap in `--dui-ease-spring` so the card overshoots a little.
- **Brutalist or graphic designs:** use a hard shadow such as `6px 6px 0 var(--foreground)` and `scale` `1`, so the card lifts off the page like paper.
- **Dark designs:** shadows barely show on dark backgrounds; use a coloured glow such as `0 12px 32px -12px var(--primary)`.

## Accessibility

- With reduced motion the card doesn't move; the shadow still fades in, so hover and focus stay visible.
- Keyboard focus lifts the card too, through `:focus-within`. Keep a visible focus ring on the card as well.
