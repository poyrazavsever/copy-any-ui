"use client";

import { type ElementType, useEffect, useRef } from "react";

/**
 * A display word that bends in 3D like a strip of paper: move the mouse over it and the
 * letters away from the pointer curl back on a curve, tipping on their own horizontal
 * axis and sinking into the page. Above the middle it curls one way, below it the other.
 * Pass `bend` (from -1 to 1) to drive it without a mouse, for touch or a toggle.
 * Mouse only for the pointer part; screen readers get the plain word; with reduced motion
 * it stays flat.
 */
const css = `
.drape-bend { display: inline-block; white-space: nowrap; perspective: 7em; }
.drape-bend > span[aria-hidden] { display: inline-block; transform-origin: 50% 50% -0.4em;
  transition: transform calc(var(--dui-duration-slow, 320ms) * 1.4) var(--dui-ease-spring, cubic-bezier(0.34, 1.56, 0.64, 1)); }
@media (prefers-reduced-motion: reduce) { .drape-bend > span[aria-hidden] { transform: none !important; } }
`;

interface BendWordProps {
  text: string;
  as?: ElementType;
  /** Drive the bend from outside, -1 to 1. Leave undefined to follow the mouse. */
  bend?: number;
  /** Strongest tilt of the outermost letters, in degrees. */
  angle?: number;
  className?: string;
}

export function BendWord({
  text,
  as: Tag = "span",
  bend,
  angle = 70,
  className = "",
}: BendWordProps) {
  const root = useRef<HTMLElement>(null);

  const apply = (b: number, center: number) => {
    const el = root.current;
    if (!el) return;
    const letters = el.querySelectorAll<HTMLElement>("span[aria-hidden]");
    const n = letters.length;
    const half = Math.max(1, n / 2);
    letters.forEach((l, i) => {
      if (b === 0) {
        l.style.transform = "";
        return;
      }
      const k = Math.min(1.4, Math.abs(i + 0.5 - center) / half);
      const curl = k * k;
      const rot = (b * angle * curl).toFixed(1);
      const y = (b * curl * 0.35).toFixed(3);
      const z = (-Math.abs(b) * curl * 0.9).toFixed(3);
      l.style.transform = `translateY(${y}em) translateZ(${z}em) rotateX(${rot}deg)`;
    });
  };

  // Driven from outside: follow `bend`, and go flat when it's handed back to the mouse.
  // biome-ignore lint/correctness/useExhaustiveDependencies: apply only reads the ref and `angle`
  useEffect(() => {
    const n = root.current?.querySelectorAll("span[aria-hidden]").length ?? 0;
    apply(bend ?? 0, n / 2);
  }, [bend, angle]);

  return (
    <Tag
      ref={root}
      className={`drape-bend ${className}`}
      onPointerMove={(e: React.PointerEvent<HTMLElement>) => {
        if (e.pointerType !== "mouse" || bend !== undefined) return;
        const box = e.currentTarget.getBoundingClientRect();
        const n = e.currentTarget.querySelectorAll("span[aria-hidden]").length;
        const b = Math.max(-1, Math.min(1, ((e.clientY - box.top) / box.height - 0.5) * 2.4));
        apply(b, ((e.clientX - box.left) / box.width) * n);
      }}
      onPointerLeave={() => bend === undefined && apply(0, 0)}
    >
      <style href="drapeui-bend-word" precedence="drapeui">
        {css}
      </style>
      <span className="sr-only">{text}</span>
      {Array.from(text).map((c, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: letters of a fixed word
        <span key={i} aria-hidden>
          {c === " " ? "\u00a0" : c}
        </span>
      ))}
    </Tag>
  );
}
