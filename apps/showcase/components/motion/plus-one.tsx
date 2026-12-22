"use client";

import { type ComponentProps, type ReactNode, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * A button for things people press over and over (upvotes, claps, reps, points): each
 * press sends a small "+1" floating up from the button and bumps the count, whose digits
 * roll. Fast presses stack. The count is the button's text, so screen readers hear it.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-plus { 0% { transform: translate(-50%, 0) scale(0.7); opacity: 0; } 20% { opacity: 1; transform: translate(-50%, -60%) scale(1); } 100% { transform: translate(calc(-50% + var(--dx)), -260%) scale(0.9); opacity: 0; } }
.drape-plus { position: relative; overflow: visible; font-variant-numeric: tabular-nums; }
.drape-plus-float { position: absolute; left: 50%; top: 0; pointer-events: none; font-weight: 700; font-size: 0.8rem; color: var(--plus-color, var(--primary));
  animation: drape-plus calc(var(--dui-duration-slow, 320ms) * 2.6) var(--dui-ease-out, ease-out) forwards; }
@keyframes drape-plus-bump { 40% { transform: translateY(-20%); } }
.drape-plus-count { display: inline-block; }
.drape-plus-count[data-bump] { animation: drape-plus-bump var(--dui-duration-slow, 320ms) var(--dui-ease-spring, ease-out); }
@media (prefers-reduced-motion: reduce) { .drape-plus-float { display: none; } .drape-plus-count[data-bump] { animation: none; } }
}
`;

export function PlusOne({
  icon,
  start = 0,
  className = "",
  onClick,
  ...props
}: ComponentProps<typeof Button> & { icon?: ReactNode; start?: number }) {
  const [count, setCount] = useState(start);
  const [floats, setFloats] = useState<{ id: number; dx: number }[]>([]);
  const next = useRef(0);
  return (
    <Button
      variant="outline"
      className={`drape-plus ${className}`}
      onClick={(e) => {
        setCount((c) => c + 1);
        const id = next.current++;
        setFloats((f) => [...f.slice(-5), { id, dx: Math.round(Math.random() * 24 - 12) }]);
        onClick?.(e);
      }}
      {...props}
    >
      <style href="drapeui-plus-one" precedence="drapeui">
        {css}
      </style>
      {icon}
      <span key={count} className="drape-plus-count" data-bump={count !== start || undefined}>
        {count}
      </span>
      {floats.map((f) => (
        <span
          key={f.id}
          aria-hidden
          className="drape-plus-float"
          style={{ ["--dx" as string]: `${f.dx}px` }}
          onAnimationEnd={() => setFloats((all) => all.filter((x) => x.id !== f.id))}
        >
          +1
        </span>
      ))}
    </Button>
  );
}
