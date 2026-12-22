"use client";

import { type ElementType, useRef } from "react";

/**
 * A display headline whose letters swell toward the pointer: the letters nearest it turn
 * heavier, falling off smoothly to either side, like a wave following the cursor. Needs a
 * variable font. Each letter keeps the width of its heaviest weight from the start, so the
 * line never shifts as weights change. Decoration on a pointer: screen readers get the
 * plain text, and nothing happens on touch or with reduced motion.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-wave { display: inline-block; white-space: nowrap; }
.drape-wave-l { display: inline-grid; justify-items: center; }
.drape-wave-l > * { grid-area: 1 / 1; }
.drape-wave-l > [data-reserve] { visibility: hidden; font-weight: var(--wave-max, 900); }
.drape-wave-l > [data-face] { font-weight: var(--w, var(--wave-min, 300)); transition: font-weight var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out); }
@media (prefers-reduced-motion: reduce) { .drape-wave-l > [data-face] { font-weight: var(--wave-min, 300) !important; } }
}
`;

export function WeightWave({
  text,
  as: Tag = "span",
  min = 300,
  max = 900,
  radius = 3,
  className = "",
}: {
  text: string;
  as?: ElementType;
  min?: number;
  max?: number;
  /** How far the swell reaches, in letters to each side. */
  radius?: number;
  className?: string;
}) {
  const root = useRef<HTMLElement>(null);
  const set = (x: number | null) => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = el.querySelectorAll<HTMLElement>(".drape-wave-l");
    const w = letters[0]?.offsetWidth || 1;
    for (const l of letters) {
      if (x === null) {
        l.style.removeProperty("--w");
        continue;
      }
      const r = l.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - x) / (w * radius);
      const k = Math.max(0, 1 - d);
      l.style.setProperty("--w", String(Math.round(min + (max - min) * k * k * (3 - 2 * k))));
    }
  };
  return (
    <Tag
      ref={root}
      className={`drape-wave ${className}`}
      style={{ "--wave-min": min, "--wave-max": max } as React.CSSProperties}
      onPointerMove={(e: React.PointerEvent) => e.pointerType === "mouse" && set(e.clientX)}
      onPointerLeave={() => set(null)}
    >
      <style href="drapeui-weight-wave" precedence="drapeui">
        {css}
      </style>
      <span className="sr-only">{text}</span>
      {Array.from(text).map((c, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: letters of a fixed string
        <span key={i} aria-hidden className="drape-wave-l">
          <span data-reserve>{c === " " ? "\u00a0" : c}</span>
          <span data-face>{c === " " ? "\u00a0" : c}</span>
        </span>
      ))}
    </Tag>
  );
}
