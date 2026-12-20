/**
 * Three rising bars that show a level (priority, signal, effort), with "urgent" as a filled
 * square with a mark. When the row they sit in is hovered or keyboard-active (`[data-active]`,
 * as `useMenuNav` sets it) the bars run a short wave from left to right, and when the level
 * changes the bars fill one after another. Pure CSS; with reduced motion they don't wave.
 */
const css = `
.drape-bars { display: inline-flex; align-items: flex-end; gap: 2px; width: 14px; height: 14px; padding: 1px 0; }
.drape-bars > i { flex: 1; border-radius: 1.5px; background: currentColor; opacity: 0.22; transform-origin: bottom;
  transition: opacity var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out) calc(var(--b) * 60ms); }
.drape-bars > i:nth-child(1) { height: 40%; --b: 0; }
.drape-bars > i:nth-child(2) { height: 70%; --b: 1; }
.drape-bars > i:nth-child(3) { height: 100%; --b: 2; }
.drape-bars > i[data-on] { opacity: 1; }
@keyframes drape-bars-wave { 0%, 100% { transform: scaleY(1); } 45% { transform: scaleY(0.45); } }
[data-active] .drape-bars > i, .drape-bars-host:hover .drape-bars > i {
  animation: drape-bars-wave calc(var(--dui-duration-slow, 360ms) * 1.2) var(--dui-ease-in-out, ease-in-out) calc(var(--b) * 70ms) 1 both; }
.drape-bars-urgent { display: inline-grid; place-items: center; width: 14px; height: 14px; border-radius: 3.5px; background: currentColor; }
.drape-bars-urgent > b { color: var(--popover, #fff); font: 800 10px/1 ui-sans-serif, system-ui, sans-serif; }
@keyframes drape-bars-pulse { 0%, 100% { transform: scale(1); } 40% { transform: scale(0.8) rotate(-8deg); } 70% { transform: scale(1.08) rotate(4deg); } }
[data-active] .drape-bars-urgent, .drape-bars-host:hover .drape-bars-urgent {
  animation: drape-bars-pulse calc(var(--dui-duration-slow, 360ms) * 1.3) var(--dui-ease-spring, ease-out) 1 both; }
.drape-bars-none { display: inline-flex; gap: 2px; align-items: center; width: 14px; height: 14px; }
.drape-bars-none > i { width: 3px; height: 1.5px; border-radius: 1px; background: currentColor; opacity: 0.6; }
@media (prefers-reduced-motion: reduce) {
  .drape-bars > i, .drape-bars-urgent { animation: none !important; }
  .drape-bars > i { transition-delay: 0s; }
}
`;

/** 0 = none, 1–3 = low to high, 4 = urgent. */
export function SignalBars({
  level,
  className = "",
}: {
  level: 0 | 1 | 2 | 3 | 4;
  className?: string;
}) {
  const style = (
    <style href="drapeui-signal-bars" precedence="drapeui">
      {css}
    </style>
  );
  if (level === 4)
    return (
      <span aria-hidden className={`drape-bars-urgent ${className}`}>
        {style}
        <b>!</b>
      </span>
    );
  if (level === 0)
    return (
      <span aria-hidden className={`drape-bars-none ${className}`}>
        {style}
        <i />
        <i />
        <i />
      </span>
    );
  return (
    <span aria-hidden className={`drape-bars ${className}`}>
      {style}
      <i data-on="" />
      <i data-on={level >= 2 ? "" : undefined} />
      <i data-on={level >= 3 ? "" : undefined} />
    </span>
  );
}
