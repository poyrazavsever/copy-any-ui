import type { CSSProperties } from "react";

/**
 * Skeleton shapes with a light band that crosses them as a wave down the list: every shape in
 * a row sweeps together, and each row starts a little after the one above, so the band
 * seems to travel diagonally through the whole list instead of every bar flashing at once.
 * Give each `Bone` its row index. The band is a translated pseudo-element, clipped by the
 * bone. With reduced motion there is no band; the bones fade gently instead.
 */
const css = `
@keyframes drape-bone-sweep { 0% { transform: translateX(-100%); } 55%, 100% { transform: translateX(100%); } }
@keyframes drape-bone-calm { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }
.drape-bone { position: relative; display: block; overflow: hidden; background: var(--muted, #eee); }
.drape-bone::after { content: ""; position: absolute; inset: 0; transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, color-mix(in oklab, var(--background, #fff) 70%, transparent), transparent);
  animation: drape-bone-sweep 1.8s var(--dui-ease-in-out, ease-in-out) infinite; animation-delay: calc(var(--row, 0) * 110ms); }
@media (prefers-reduced-motion: reduce) {
  .drape-bone::after { display: none; }
  .drape-bone { animation: drape-bone-calm 2.4s ease-in-out infinite; }
}
`;

export function Bone({ row = 0, className = "" }: { row?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={`drape-bone ${className}`}
      style={{ "--row": row } as CSSProperties}
    >
      <style href="drapeui-skeleton-wave" precedence="drapeui">
        {css}
      </style>
    </span>
  );
}
