import type { CSSProperties } from "react";

/**
 * Dots that say "working" in five ways: they bounce one after another, pulse in place, rise
 * gently inside a chat bubble (someone is typing), chase round a circle, or fill a short row
 * and empty it again. Sizes are in `em`, so the loader scales with the text beside it, and
 * the colour is `currentColor`. Only transform and opacity move. With reduced motion the dots
 * stay put and fade slowly in turn.
 */
const css = `
@keyframes drape-dl-bounce { 0%, 70%, 100% { transform: translateY(0); } 35% { transform: translateY(-0.55em); } }
@keyframes drape-dl-pulse { 0%, 80%, 100% { transform: scale(0.45); opacity: 0.35; } 40% { transform: scale(1); opacity: 1; } }
@keyframes drape-dl-type { 0%, 60%, 100% { transform: translateY(0); opacity: 0.35; } 30% { transform: translateY(-0.22em); opacity: 0.9; } }
@keyframes drape-dl-chase { 0% { opacity: 1; transform: rotate(var(--a)) translateY(-0.62em) scale(1); } 100% { opacity: 0.15; transform: rotate(var(--a)) translateY(-0.62em) scale(0.55); } }
@keyframes drape-dl-grow { 0% { transform: scale(0); } 25%, 55% { transform: scale(1); } 80%, 100% { transform: scale(0); } }
@keyframes drape-dl-calm { 0%, 100% { opacity: 0.3; } 50% { opacity: 1; } }
.drape-dl { display: inline-flex; align-items: center; gap: 0.3em; color: inherit; flex: none; }
.drape-dl > i { display: block; width: 0.42em; height: 0.42em; border-radius: 999px; background: currentColor; }
.drape-dl[data-v="bounce"] { height: 1.1em; align-items: flex-end; padding-bottom: 0.1em; }
.drape-dl[data-v="bounce"] > i { animation: drape-dl-bounce 1.1s var(--dui-ease-in-out, cubic-bezier(0.65, 0, 0.35, 1)) infinite;
  animation-delay: calc(var(--i) * 120ms); }
.drape-dl[data-v="pulse"] > i { width: 0.5em; height: 0.5em; animation: drape-dl-pulse 1.2s ease-in-out infinite; animation-delay: calc(var(--i) * 160ms); }
.drape-dl[data-v="typing"] { padding: 0.7em 0.9em; border-radius: 1.2em 1.2em 1.2em 0.35em; background: var(--muted, #eee); color: var(--muted-foreground, #666); gap: 0.28em; }
.drape-dl[data-v="typing"] > i { width: 0.45em; height: 0.45em; animation: drape-dl-type 1.3s ease-in-out infinite; animation-delay: calc(var(--i) * 170ms); }
.drape-dl[data-v="chase"] { position: relative; width: 1.6em; height: 1.6em; }
.drape-dl[data-v="chase"] > i { position: absolute; left: calc(50% - 0.16em); top: calc(50% - 0.16em); width: 0.32em; height: 0.32em;
  transform: rotate(var(--a)) translateY(-0.62em); animation: drape-dl-chase 0.96s linear infinite;
  animation-delay: calc(var(--i) * 120ms - 0.96s); }
.drape-dl[data-v="grow"] { gap: 0.22em; }
.drape-dl[data-v="grow"] > i { width: 0.36em; height: 0.36em; animation: drape-dl-grow 1.8s var(--dui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)) infinite;
  animation-delay: calc(var(--i) * 90ms); }
@media (prefers-reduced-motion: reduce) {
  .drape-dl > i, .drape-dl[data-v] > i { animation-name: drape-dl-calm; animation-duration: 2.4s; animation-timing-function: ease-in-out; }
  .drape-dl[data-v="chase"] > i { transform: rotate(var(--a)) translateY(-0.62em); }
  .drape-dl[data-v="pulse"] > i, .drape-dl[data-v="grow"] > i { transform: none; }
}
`;

export type DotVariant = "bounce" | "pulse" | "typing" | "chase" | "grow";

const COUNT: Record<DotVariant, number> = { bounce: 3, pulse: 3, typing: 3, chase: 8, grow: 5 };

export function DotLoader({
  variant = "bounce",
  label,
  className = "",
}: {
  variant?: DotVariant;
  /** Read out to screen readers; without it the dots are decoration. */
  label?: string;
  className?: string;
}) {
  const n = COUNT[variant];
  const a11y = label ? { role: "status", "aria-label": label } : { "aria-hidden": true };
  return (
    <span {...a11y} className={`drape-dl ${className}`} data-v={variant}>
      <style href="drapeui-dot-loader" precedence="drapeui">
        {css}
      </style>
      {Array.from({ length: n }, (_, i) => (
        <i
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed row of dots.
          key={i}
          style={{ "--i": i, "--a": `${(360 / n) * i}deg` } as CSSProperties}
        />
      ))}
    </span>
  );
}
