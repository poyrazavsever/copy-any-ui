import type { CSSProperties, ElementType, ReactNode } from "react";

/**
 * Something that plays its entrance once, as the page first paints: a fade, a rise, out
 * of a blur, a scale, a drop from above, a curtain wipe or a springy pop. Pure CSS
 * keyframes, so it starts with the first paint and never waits for JavaScript: if the
 * script is slow or fails, nothing is stuck hidden, and nothing flashes when it arrives.
 *
 * `order` places it in a sequence: each step waits a little longer than the last. Timing
 * comes from drapeui's motion tokens, with fallbacks for apps without them. With reduced
 * motion everything is simply there.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-enter {
  --enter-step: calc(var(--dui-stagger, 40ms) * 2.5);
  animation: var(--enter-name) calc(var(--dui-duration-slow, 320ms) * var(--enter-length, 2))
    var(--enter-ease, var(--dui-ease-out, cubic-bezier(0.16, 1, 0.3, 1))) both;
  animation-delay: calc(var(--enter-delay, 0ms) + var(--enter-order, 0) * var(--enter-step));
}
.drape-enter[data-effect="fade"] { --enter-name: drape-enter-fade; }
.drape-enter[data-effect="rise"] { --enter-name: drape-enter-rise; }
.drape-enter[data-effect="blur"] { --enter-name: drape-enter-blur; }
.drape-enter[data-effect="scale"] { --enter-name: drape-enter-scale; }
.drape-enter[data-effect="drop"] { --enter-name: drape-enter-drop; }
.drape-enter[data-effect="curtain"] { --enter-name: drape-enter-curtain; --enter-ease: var(--dui-ease-in-out, cubic-bezier(0.65, 0, 0.35, 1)); }
.drape-enter[data-effect="pop"] {
  --enter-name: drape-enter-pop;
  --enter-length: 1.4;
  --enter-ease: var(--dui-ease-spring, cubic-bezier(0.34, 1.56, 0.64, 1));
}
@keyframes drape-enter-fade { from { opacity: 0; } }
@keyframes drape-enter-rise {
  from { opacity: 0; transform: translateY(calc(var(--dui-enter-distance, 8px) * 3)); }
}
@keyframes drape-enter-blur {
  from { opacity: 0; filter: blur(12px); transform: scale(1.02); }
}
@keyframes drape-enter-scale {
  from { opacity: 0; transform: scale(0.94); }
}
@keyframes drape-enter-drop {
  from { opacity: 0; transform: translateY(calc(var(--dui-enter-distance, 8px) * -2)); }
}
@keyframes drape-enter-curtain {
  from { clip-path: inset(0 100% 0 0 round var(--radius, 12px)); }
  to { clip-path: inset(0 0 0 0 round var(--radius, 12px)); }
}
@keyframes drape-enter-pop {
  from { opacity: 0; transform: scale(0.6); }
}
@media (prefers-reduced-motion: reduce) {
  .drape-enter { animation: none; }
}
}
`;

export type EnterEffect = "fade" | "rise" | "blur" | "scale" | "drop" | "curtain" | "pop";

interface EnterProps {
  children: ReactNode;
  effect?: EnterEffect;
  /** Its place in a sequence: 0 plays first, 1 a step later, and so on. */
  order?: number;
  /** Extra wait before it starts, e.g. "200ms". */
  delay?: string;
  /** Length as a multiple of `--dui-duration-slow`. Defaults to 2 (1.4 for pop). */
  length?: number;
  as?: ElementType;
  className?: string;
}

export function Enter({
  children,
  effect = "rise",
  order = 0,
  delay,
  length,
  as: Tag = "div",
  className = "",
}: EnterProps) {
  const style = {
    "--enter-order": order,
    ...(delay ? { "--enter-delay": delay } : {}),
    ...(length ? { "--enter-length": length } : {}),
  } as CSSProperties;
  return (
    <Tag data-effect={effect} className={`drape-enter ${className}`} style={style}>
      <style href="drapeui-enter" precedence="drapeui">
        {css}
      </style>
      {children}
    </Tag>
  );
}
