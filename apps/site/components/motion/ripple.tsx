"use client";

import { type ComponentProps, type CSSProperties, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * A button that sends a ripple out from where it was pressed. Presses stack, and a keyboard
 * press ripples from the centre. The ripple is drawn in the text colour, so it suits any variant.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-ripple {
  from { transform: translate(-50%, -50%) scale(0); opacity: var(--ripple-opacity, 0.3); }
  to { transform: translate(-50%, -50%) scale(1); opacity: 0; }
}
@keyframes drape-ripple-still {
  from { transform: translate(-50%, -50%); opacity: calc(var(--ripple-opacity, 0.3) / 2); }
  to { transform: translate(-50%, -50%); opacity: 0; }
}
.drape-ripple {
  position: absolute;
  border-radius: 9999px;
  background: currentColor;
  pointer-events: none;
  animation: drape-ripple var(--ripple-duration, calc(var(--dui-duration-slow, 400ms) * 1.6))
    var(--dui-ease-out, cubic-bezier(0.22, 1, 0.36, 1)) forwards;
}
@media (prefers-reduced-motion: reduce) {
  .drape-ripple {
    animation-name: drape-ripple-still;
  }
}
}
`;

type RippleProps = Omit<ComponentProps<typeof Button>, "style"> & {
  style?: CSSProperties;
  /** How long one ripple takes to spread and fade, e.g. "600ms". */
  duration?: string;
  /** Opacity of the ripple when it starts, from 0 to 1. */
  opacity?: number;
};

interface Wave {
  id: number;
  x: number;
  y: number;
  size: number;
}

export function Ripple({
  duration,
  opacity,
  className = "",
  style,
  children,
  onPointerDown,
  onClick,
  ...props
}: RippleProps) {
  const [waves, setWaves] = useState<Wave[]>([]);
  const nextId = useRef(0);

  const add = (target: HTMLElement, clientX?: number, clientY?: number) => {
    const box = target.getBoundingClientRect();
    const x = clientX === undefined ? box.width / 2 : clientX - box.left;
    const y = clientY === undefined ? box.height / 2 : clientY - box.top;
    // Big enough to reach the farthest corner from the press point.
    const size = 2 * Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
    setWaves((all) => [...all, { id: nextId.current++, x, y, size }]);
  };

  const vars = {
    ...(duration ? { "--ripple-duration": duration } : {}),
    ...(opacity !== undefined ? { "--ripple-opacity": opacity } : {}),
    ...style,
  } as CSSProperties;

  return (
    <Button
      className={`relative overflow-hidden ${className}`}
      style={vars}
      onPointerDown={(event) => {
        if (event.button === 0) add(event.currentTarget, event.clientX, event.clientY);
        onPointerDown?.(event);
      }}
      onClick={(event) => {
        // detail is 0 when the click came from the keyboard: ripple from the centre.
        if (event.detail === 0) add(event.currentTarget);
        onClick?.(event);
      }}
      {...props}
    >
      <style href="drapeui-ripple" precedence="drapeui">
        {css}
      </style>
      {children}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
      >
        {waves.map((w) => (
          <span
            key={w.id}
            className="drape-ripple"
            style={{ left: w.x, top: w.y, width: w.size, height: w.size }}
            onAnimationEnd={() => setWaves((all) => all.filter((o) => o.id !== w.id))}
          />
        ))}
      </span>
    </Button>
  );
}
