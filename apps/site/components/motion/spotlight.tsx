"use client";

import type { ComponentProps, CSSProperties, PointerEvent } from "react";
import { Card } from "@/components/ui/card";

/**
 * A card with a soft light that follows the pointer inside it, and a brighter edge where
 * the pointer is closest. Each card in a grid keeps its own light.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-spotlight {
  position: relative;
  isolation: isolate;
}
.drape-spotlight::before,
.drape-spotlight::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0;
  transition: opacity var(--dui-duration-slow, 420ms) var(--dui-ease-out, cubic-bezier(0.2, 0, 0, 1));
}
/* The fill sits under the content but over the card's background. */
.drape-spotlight::before {
  z-index: -1;
  background: radial-gradient(
    var(--spot-radius, 200px) circle at var(--spot-x, 50%) var(--spot-y, 50%),
    color-mix(in oklab, var(--spot-color, var(--primary)) var(--spot-strength, 14%), transparent),
    transparent 70%
  );
}
/* The edge: the same light, masked down to a 1px ring. */
.drape-spotlight::after {
  padding: 1px;
  background: radial-gradient(
    calc(var(--spot-radius, 200px) * 0.6) circle at var(--spot-x, 50%) var(--spot-y, 50%),
    var(--spot-color, var(--primary)),
    transparent 70%
  );
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
}
.drape-spotlight[data-active]::before,
.drape-spotlight[data-active]::after {
  opacity: 1;
}
}
`;

interface SpotlightProps extends ComponentProps<typeof Card> {
  /** Radius of the light in px. */
  radius?: number;
  /** Any CSS colour. Defaults to the theme's primary. */
  color?: string;
  /** How much colour the fill adds, from 0 to 100 (percent). */
  strength?: number;
}

export function Spotlight({
  radius = 200,
  color,
  strength = 14,
  className = "",
  style,
  ...props
}: SpotlightProps) {
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    if (event.pointerType !== "mouse") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = el.getBoundingClientRect();
    el.dataset.active = "";
    el.style.setProperty("--spot-x", `${event.clientX - box.left}px`);
    el.style.setProperty("--spot-y", `${event.clientY - box.top}px`);
  };
  const leave = (event: PointerEvent<HTMLDivElement>) => {
    delete event.currentTarget.dataset.active;
  };

  return (
    <>
      <style href="drapeui-spotlight" precedence="drapeui">
        {css}
      </style>
      <Card
        {...props}
        onPointerMove={move}
        onPointerLeave={leave}
        className={`drape-spotlight ${className}`}
        style={
          {
            ...style,
            "--spot-radius": `${radius}px`,
            "--spot-strength": `${strength}%`,
            ...(color ? { "--spot-color": color } : {}),
          } as CSSProperties
        }
      />
    </>
  );
}
