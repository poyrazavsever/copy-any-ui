"use client";

import { type CSSProperties, type PointerEvent, type ReactNode, useRef } from "react";

/**
 * Tilts its child in 3D toward the pointer, with a soft glare that follows it, and eases
 * back to flat when the pointer leaves. Wrap a card with it.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-tilt {
  position: relative;
  transition: transform var(--dui-duration-slow, 420ms)
    var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1));
}
.drape-tilt[data-active] {
  transition-duration: var(--dui-duration-fast, 120ms);
  transition-timing-function: var(--dui-ease-out, cubic-bezier(0.2, 0, 0, 1));
}
.drape-tilt-glare {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    circle at var(--tilt-x, 50%) var(--tilt-y, 50%),
    rgb(255 255 255 / var(--tilt-glare, 0.25)),
    transparent 60%
  );
  transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, cubic-bezier(0.2, 0, 0, 1));
}
.drape-tilt[data-active] .drape-tilt-glare {
  opacity: 1;
}
}
`;

interface TiltProps {
  children: ReactNode;
  /** Applied to the tilting layer. Match the card's corner radius so the glare fits. */
  className?: string;
  /** Largest tilt in degrees, reached at the edges. */
  max?: number;
  /** Strength of the glare, from 0 (none) to 1. */
  glare?: number;
  /** Scale while the pointer is over it. */
  scale?: number;
  /** Distance to the viewer in px. Smaller is more dramatic. */
  perspective?: number;
}

export function Tilt({
  children,
  className = "rounded-xl",
  max = 8,
  glare = 0.25,
  scale = 1.02,
  perspective = 800,
}: TiltProps) {
  const inner = useRef<HTMLDivElement>(null);

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const el = inner.current;
    if (!el || event.pointerType !== "mouse") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Measure the outer box, which never rotates, so the numbers stay steady.
    const box = event.currentTarget.getBoundingClientRect();
    const x = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1);
    const y = Math.min(Math.max((event.clientY - box.top) / box.height, 0), 1);
    el.dataset.active = "";
    el.style.transform = `rotateX(${(0.5 - y) * 2 * max}deg) rotateY(${(x - 0.5) * 2 * max}deg) scale(${scale})`;
    el.style.setProperty("--tilt-x", `${x * 100}%`);
    el.style.setProperty("--tilt-y", `${y * 100}%`);
  };
  const leave = () => {
    const el = inner.current;
    if (!el) return;
    delete el.dataset.active;
    el.style.transform = "";
  };

  return (
    <div onPointerMove={move} onPointerLeave={leave} style={{ perspective }}>
      <style href="drapeui-tilt" precedence="drapeui">
        {css}
      </style>
      <div
        ref={inner}
        className={`drape-tilt ${className}`}
        style={{ "--tilt-glare": glare } as CSSProperties}
      >
        {children}
        <div aria-hidden className="drape-tilt-glare" />
      </div>
    </div>
  );
}
