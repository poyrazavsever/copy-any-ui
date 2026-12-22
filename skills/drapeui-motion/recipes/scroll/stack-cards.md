---
name: stack-cards
title: Stack cards
category: scroll
summary: Cards that pin one after another and pile up, the ones underneath shrinking back a little.
---

# Stack cards

Each card pins near the top of the screen and the next one slides up over it; the cards underneath shrink back and dim a little, like a deck being dealt. It turns three to five steps into something you move through.

## Use it for

- Three to five steps, plans or case studies, each a big card.
- Not for long lists, and not inside another pinned section.

## Build it

Sticky positioning pins each card; a CSS scroll-driven animation on the whole list (`exit-crossing`, split evenly between the cards) shrinks each one while the next arrives. No JavaScript. Without support the cards still stack, just without shrinking.

<!-- source: components/motion/stack-cards.tsx -->
```tsx
import { Children, type CSSProperties, isValidElement, type ReactNode } from "react";

/**
 * Cards that pin one after another and pile up: each new card slides up over the last,
 * which shrinks back and dims a little, like a deck being dealt. Sticky positioning does
 * the pinning; a CSS scroll-driven animation on the whole list does the shrinking. Without
 * support, or with reduced motion, the cards still stack, just without shrinking.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-stack { view-timeline-name: --drape-stack; list-style: none; margin: 0; padding: 0; }
.drape-stack > li {
  position: sticky;
  top: calc(var(--stack-top, 96px) + var(--i) * var(--stack-step, 16px));
  padding-bottom: var(--stack-gap, 24px);
}
.drape-stack__card { transform-origin: 50% 0; }
@keyframes drape-stack-card {
  to {
    transform: scale(calc(1 - (var(--n) - 1 - var(--i)) * var(--stack-shrink, 0.04)));
    filter: brightness(var(--stack-dim, 0.92));
  }
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .drape-stack__card {
      animation: drape-stack-card auto linear both;
      animation-timeline: --drape-stack;
      animation-range:
        exit-crossing calc(var(--i) / var(--n) * 100%)
        exit-crossing calc((var(--i) + 1) / var(--n) * 100%);
    }
    .drape-stack > li:last-child > .drape-stack__card { animation: none; }
  }
}
}
`;

interface StackCardsProps {
  children: ReactNode;
  className?: string;
  /** Where the first card pins, from the top of the screen, e.g. "96px" below a header. */
  top?: string;
  /** How much each pinned card sits below the one before, so their edges show. */
  step?: string;
}

export function StackCards({ children, className = "", top, step }: StackCardsProps) {
  const items = Children.toArray(children);
  const style = {
    "--n": items.length,
    ...(top ? { "--stack-top": top } : {}),
    ...(step ? { "--stack-step": step } : {}),
  } as CSSProperties;
  return (
    <ul className={`drape-stack ${className}`} style={style}>
      <style href="drapeui-stack-cards" precedence="drapeui">
        {css}
      </style>
      {items.map((child, i) => (
        <li key={isValidElement(child) ? child.key : i} style={{ "--i": i } as CSSProperties}>
          <div className="drape-stack__card">{child}</div>
        </li>
      ))}
    </ul>
  );
}
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Shrink per card (`--stack-shrink`) | `0.02` | `0.04` | `0.06` |
| `step` (edge that shows) | `8px` | `16px` | `24px` |

- It's scroll-linked, so motion tokens don't apply.
- WebKit dropped more frames on this one in our tests; check it in Safari with real content.

## Accessibility

- Reading order is the card order.
- With reduced motion the cards still stack, without shrinking.

Tested in Chromium, Firefox and WebKit; see the [scroll guide](../../../../guides/scroll.md#stack-cards).
