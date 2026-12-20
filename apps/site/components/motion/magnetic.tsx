"use client";

import { type PointerEvent, type ReactNode, useRef } from "react";

/**
 * Pulls its child toward the pointer when the pointer comes near, and lets it spring back
 * when the pointer leaves. Wrap a button or an icon link with it.
 */
interface MagneticProps {
  children: ReactNode;
  /** How far the child follows the pointer, from 0 to 1. */
  strength?: number;
  /** How close, in px around the child, the pointer starts pulling. */
  reach?: number;
}

export function Magnetic({ children, strength = 0.3, reach = 24 }: MagneticProps) {
  const inner = useRef<HTMLSpanElement>(null);

  const move = (event: PointerEvent<HTMLSpanElement>) => {
    const el = inner.current;
    if (!el || event.pointerType !== "mouse") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = el.getBoundingClientRect();
    const x = event.clientX - (box.left + box.width / 2);
    const y = event.clientY - (box.top + box.height / 2);
    el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
  };
  const leave = () => {
    if (inner.current) inner.current.style.transform = "";
  };

  return (
    // The outer span widens the area that reacts, without moving the layout.
    <span
      onPointerMove={move}
      onPointerLeave={leave}
      className="inline-block"
      style={{ padding: reach, margin: -reach }}
    >
      <span
        ref={inner}
        className="inline-block"
        style={{
          transition:
            "transform var(--dui-duration-slow, 420ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1))",
        }}
      >
        {children}
      </span>
    </span>
  );
}
