"use client";

import { type ReactNode, useEffect, useRef } from "react";

/**
 * A table cell that flashes when its value changes: green when a number goes up, red when it
 * goes down, the accent colour when an edit is saved. The flash is a tint behind the text
 * that fades out over a second, so the eye catches what changed in a live table without the
 * text itself moving. The first render never flashes. A colour change isn't motion, so it
 * stays with reduced motion, just shorter.
 */
const css = `
@keyframes drape-cell-flash { from { opacity: 1; } to { opacity: 0; } }
.drape-flash { position: relative; isolation: isolate; }
.drape-flash::before { content: ""; position: absolute; inset: -0.2rem -0.4rem; border-radius: 0.375rem;
  z-index: -1; opacity: 0; pointer-events: none; background: var(--flash-color); }
.drape-flash[data-flash]::before { animation: drape-cell-flash calc(var(--dui-duration-slow, 400ms) * 3) var(--dui-ease-out, ease-out); }
.drape-flash[data-flash="up"] { --flash-color: oklch(0.72 0.17 150 / 0.28); }
.drape-flash[data-flash="down"] { --flash-color: oklch(0.65 0.21 25 / 0.26); }
.drape-flash[data-flash="saved"] { --flash-color: color-mix(in oklab, var(--primary, #3b82f6) 22%, transparent); }
@media (prefers-reduced-motion: reduce) {
  .drape-flash[data-flash]::before { animation-duration: var(--dui-duration-slow, 400ms); }
}
`;

export type FlashTone = "up" | "down" | "saved";

interface CellFlashProps {
  /** Anything that changes when the cell should flash: the value, or a save counter. */
  value: unknown;
  /** Which colour. Leave out to pick up or down by comparing numeric values. */
  tone?: FlashTone;
  /** For numbers where lower is better (latency, errors): a rise flashes red. */
  invert?: boolean;
  children: ReactNode;
  className?: string;
}

export function CellFlash({
  value,
  tone,
  invert = false,
  children,
  className = "",
}: CellFlashProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(value);

  useEffect(() => {
    const before = prev.current;
    if (Object.is(before, value)) return;
    prev.current = value;
    const el = ref.current;
    if (!el) return;
    const fell = typeof value === "number" && typeof before === "number" && value < before;
    const t = tone ?? (fell !== invert ? "down" : "up");
    // Removing and re-adding the attribute restarts the animation on rapid changes.
    el.removeAttribute("data-flash");
    void el.offsetWidth;
    el.setAttribute("data-flash", t);
  }, [value, tone, invert]);

  return (
    <span ref={ref} className={`drape-flash ${className}`}>
      <style href="drapeui-cell-flash" precedence="drapeui">
        {css}
      </style>
      {children}
    </span>
  );
}
