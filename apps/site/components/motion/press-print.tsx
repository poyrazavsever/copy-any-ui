"use client";

import { type ComponentProps, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * A button that keeps a faint fingerprint where it was pressed, as if the surface were soft,
 * and lets it fade away over a second. Each press leaves its own print. Decoration only:
 * hidden from screen readers, and skipped with reduced motion.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-print { 0% { opacity: var(--print-strength, 0.5); transform: translate(-50%, -50%) rotate(var(--r)) scale(0.85); }
  15% { opacity: var(--print-strength, 0.5); transform: translate(-50%, -50%) rotate(var(--r)) scale(1); } 100% { opacity: 0; transform: translate(-50%, -50%) rotate(var(--r)) scale(1.04); } }
.drape-print-mark { position: absolute; pointer-events: none; width: 1.9em; height: 2.3em; color: currentColor;
  animation: drape-print calc(var(--dui-duration-slow, 320ms) * 4) var(--dui-ease-out, ease-out) forwards; mix-blend-mode: soft-light; }
@media (prefers-reduced-motion: reduce) { .drape-print-mark { display: none; } }
}
`;

const RINGS = [0, 1, 2, 3, 4, 5];

export function PressPrint({
  className = "",
  children,
  onPointerDown,
  ...props
}: ComponentProps<typeof Button>) {
  const [marks, setMarks] = useState<{ id: number; x: number; y: number; r: number }[]>([]);
  const next = useRef(0);
  return (
    <Button
      className={`relative overflow-clip ${className}`}
      onPointerDown={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        const id = next.current++;
        setMarks((m) => [
          ...m.slice(-3),
          {
            id,
            x: e.clientX - b.left,
            y: e.clientY - b.top,
            r: Math.round(Math.random() * 40 - 20),
          },
        ]);
        onPointerDown?.(e);
      }}
      {...props}
    >
      <style href="drapeui-press-print" precedence="drapeui">
        {css}
      </style>
      {children}
      {marks.map((m) => (
        <svg
          key={m.id}
          aria-hidden
          className="drape-print-mark"
          viewBox="0 0 38 46"
          style={{ left: m.x, top: m.y, ["--r" as string]: `${m.r}deg` }}
          onAnimationEnd={() => setMarks((all) => all.filter((x) => x.id !== m.id))}
        >
          {RINGS.map((i) => (
            <ellipse
              key={i}
              cx="19"
              cy="24"
              rx={4 + i * 3}
              ry={5 + i * 3.6}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeDasharray={i % 2 ? "9 3" : "14 2"}
            />
          ))}
        </svg>
      ))}
    </Button>
  );
}
