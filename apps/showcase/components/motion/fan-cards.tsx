import { Children, type CSSProperties, type ReactNode } from "react";

/**
 * A small pile of cards that fans out when the pointer rests on it or focus moves into it,
 * like a hand of cards: the middle one stays, the others turn and slide out to the sides.
 * Good for a stack of examples, templates or photos that hints there's more. Touch screens
 * see it half-fanned. Works in server components.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-fan { display: grid; justify-items: center; padding-block: 1rem; }
.drape-fan > * {
  grid-area: 1 / 1;
  --o: calc(var(--i) - (var(--n) - 1) / 2);
  transform-origin: 50% 110%;
  transform: rotate(calc(var(--o) * var(--fan-rest, 2deg))) translateX(calc(var(--o) * 4px));
  transition: transform calc(var(--dui-duration-slow, 400ms) * 1.1) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1));
  transition-delay: calc((var(--n) - 1 - var(--i)) * 20ms);
}
/* Keyboard focus fans it; a tap on a phone doesn't count as focus-visible, so it doesn't stick. */
.drape-fan:has(:focus-visible) > * {
  transform: rotate(calc(var(--o) * var(--fan-spread, 9deg))) translateX(calc(var(--o) * var(--fan-shift, 38%)));
  transition-delay: calc(var(--i) * 25ms);
}
@media (hover: hover) {
  .drape-fan:hover > * {
    transform: rotate(calc(var(--o) * var(--fan-spread, 9deg))) translateX(calc(var(--o) * var(--fan-shift, 38%)));
    transition-delay: calc(var(--i) * 25ms);
  }
}
@media (hover: none) {
  .drape-fan > * {
    /* Half-fanned, and narrow enough to stay on a phone screen. */
    transform: rotate(calc(var(--o) * var(--fan-spread, 9deg) * 0.5)) translateX(calc(var(--o) * var(--fan-shift, 38%) * 0.3));
  }
}
@media (prefers-reduced-motion: reduce) {
  .drape-fan > * { transition: none; }
}
}
`;

interface FanCardsProps {
  /** The cards, back to front: the last one sits on top. Three to five work best. */
  children: ReactNode;
  /** Degrees between neighbours when fanned. */
  spread?: number;
  className?: string;
}

export function FanCards({ children, spread, className = "" }: FanCardsProps) {
  const items = Children.toArray(children);
  return (
    <div
      className={`drape-fan ${className}`}
      style={(spread ? { "--fan-spread": `${spread}deg` } : {}) as CSSProperties}
    >
      <style href="drapeui-fan-cards" precedence="drapeui">
        {css}
      </style>
      {items.map((child, i) => (
        <div
          key={(child as { key?: string }).key ?? i}
          style={{ "--i": i, "--n": items.length } as CSSProperties}
        >
          {child}
        </div>
      ))}
    </div>
  );
}
