import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Plays the inside of a panel in order each time the panel opens. Wrap the panel's content in
 * `OpenReveal open={…}` and mark the parts:
 * - `data-line` with `style={revealAt(i)}` rises a few pixels out of a slight blur, one line after
 *   another;
 * - `data-pop` with `style={revealAt(i)}` springs up from nothing, for ticks and badges.
 * The animation starts when `open` turns true, so it replays on every opening, and it is the
 * only thing that hides them: when closed or with reduced motion, everything is simply visible.
 */
const css = `
@keyframes drape-reveal-line { from { opacity: 0; transform: translateY(8px); filter: blur(3px); } }
@keyframes drape-reveal-pop { 0% { opacity: 0; transform: scale(0.2); } 60% { opacity: 1; transform: scale(1.18); } }
.drape-reveal[data-open="true"] [data-line] {
  animation: drape-reveal-line calc(var(--dui-duration-slow, 360ms) * 1.2) var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)) both;
  animation-delay: calc(var(--dui-duration-fast, 150ms) + var(--reveal-i, 0) * var(--dui-stagger, 40ms) * 2); }
.drape-reveal[data-open="true"] [data-pop] {
  animation: drape-reveal-pop var(--dui-duration-slow, 360ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)) both;
  animation-delay: calc(var(--dui-duration-base, 220ms) + var(--reveal-i, 0) * var(--dui-stagger, 40ms)); }
@media (prefers-reduced-motion: reduce) {
  .drape-reveal[data-open="true"] [data-line], .drape-reveal[data-open="true"] [data-pop] { animation: none; }
}
`;

/** The order of a part inside `OpenReveal`. */
export const revealAt = (i: number) => ({ "--reveal-i": i }) as CSSProperties;

export function OpenReveal({
  open,
  className,
  children,
}: {
  open: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("drape-reveal", className)} data-open={open}>
      <style href="drapeui-open-reveal" precedence="drapeui">
        {css}
      </style>
      {children}
    </div>
  );
}
