"use client";

import { type CSSProperties, type ReactNode, useRef } from "react";

/**
 * A quiet grid of dots behind a section, where the dots near the pointer light up in the
 * theme colour and fade back as it moves on, like a torch over a pegboard. Two dot layers:
 * a faint one everywhere, and a bright one masked to a circle around the pointer. Mouse
 * only; on touch screens and with reduced motion only the faint grid shows.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-dot-glow { position: relative; isolation: isolate; }
.drape-dot-glow__layer { position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background-image: radial-gradient(circle, var(--dg-color) var(--dg-dot, 1.2px), transparent calc(var(--dg-dot, 1.2px) + 0.5px));
  background-size: var(--dg-cell, 22px) var(--dg-cell, 22px); }
.drape-dot-glow__layer[data-base] { --dg-color: color-mix(in oklab, var(--foreground, #000) 16%, transparent); }
.drape-dot-glow__layer[data-lit] {
  --dg-color: var(--dg-light, var(--primary, currentColor));
  --dg-dot: 1.8px;
  -webkit-mask-image: radial-gradient(var(--dg-radius, 160px) circle at var(--dg-x, -999px) var(--dg-y, -999px), #000, transparent);
  mask-image: radial-gradient(var(--dg-radius, 160px) circle at var(--dg-x, -999px) var(--dg-y, -999px), #000, transparent);
  opacity: 0; transition: opacity var(--dui-duration-slow, 400ms) var(--dui-ease-out, ease-out);
}
@media (hover: hover) {
  .drape-dot-glow:hover > .drape-dot-glow__layer[data-lit] { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .drape-dot-glow__layer[data-lit] { display: none; }
}
}
`;

interface DotGlowProps {
  children?: ReactNode;
  /** Colour of the lit dots. Defaults to the theme's primary. */
  color?: string;
  /** Distance between dots in px. */
  cell?: number;
  /** Radius of the lit circle in px. */
  radius?: number;
  className?: string;
}

export function DotGlow({ children, color, cell, radius, className = "" }: DotGlowProps) {
  const lit = useRef<HTMLDivElement>(null);
  const style = {
    ...(color ? { "--dg-light": color } : {}),
    ...(cell ? { "--dg-cell": `${cell}px` } : {}),
    ...(radius ? { "--dg-radius": `${radius}px` } : {}),
  } as CSSProperties;
  return (
    <div
      className={`drape-dot-glow ${className}`}
      style={style}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !lit.current) return;
        const box = e.currentTarget.getBoundingClientRect();
        lit.current.style.setProperty("--dg-x", `${e.clientX - box.left}px`);
        lit.current.style.setProperty("--dg-y", `${e.clientY - box.top}px`);
      }}
    >
      <style href="drapeui-dot-glow" precedence="drapeui">
        {css}
      </style>
      <div aria-hidden className="drape-dot-glow__layer" data-base="" />
      <div aria-hidden ref={lit} className="drape-dot-glow__layer" data-lit="" />
      {children}
    </div>
  );
}
