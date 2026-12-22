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
