import type { CSSProperties } from "react";

/**
 * Dots on orbits. `pair`: two dots chase each other round a faint track. `trail`: one dot
 * leads and four smaller ones follow, so it reads as a comet. `rings`: two tracks turn in
 * opposite directions at different speeds. `atom`: three tilted ellipses, each with a dot
 * running along it (CSS `offset-path`). All rotation, no layout; sized in px so the paths
 * stay exact. With reduced motion nothing travels and the dots breathe.
 */
const css = `
@keyframes drape-orb-spin { to { transform: rotate(1turn); } }
@keyframes drape-orb-run { to { offset-distance: 100%; } }
@keyframes drape-orb-calm { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }
.drape-orb { position: relative; display: inline-block; width: 48px; height: 48px; color: inherit; flex: none; }
.drape-orb__track { position: absolute; inset: 0; border-radius: 999px; border: 1.5px solid color-mix(in oklab, currentColor 16%, transparent); }
.drape-orb__arm { position: absolute; inset: 0; animation: drape-orb-spin var(--d, 1.4s) var(--e, linear) infinite; animation-direction: var(--dir, normal); }
.drape-orb__dot { position: absolute; left: 50%; top: 0; width: var(--s, 8px); height: var(--s, 8px); margin: calc(var(--s, 8px) / -2) 0 0 calc(var(--s, 8px) / -2);
  border-radius: 999px; background: currentColor; opacity: var(--op, 1); transform: rotate(var(--a, 0deg)); transform-origin: 50% calc(24px + var(--s, 8px) / 2); }
.drape-orb__inner { inset: 10px; }
.drape-orb__inner .drape-orb__dot { transform-origin: 50% calc(14px + var(--s, 8px) / 2); }
.drape-orb__ellipse { position: absolute; inset: 0; transform: rotate(var(--tilt)); }
.drape-orb__ellipse::before { content: ""; position: absolute; inset: 16px 0; border-radius: 50%; border: 1px solid color-mix(in oklab, currentColor 18%, transparent); }
.drape-orb__ellipse > i { position: absolute; left: 0; top: 0; width: 6px; height: 6px; border-radius: 999px; background: currentColor;
  offset-path: path("M 24 16 A 24 8 0 1 1 23.99 16 Z"); offset-rotate: 0deg; offset-distance: 0%;
  animation: drape-orb-run var(--d, 1.6s) linear infinite; animation-delay: var(--delay, 0s); }
.drape-orb__nucleus { position: absolute; left: 20px; top: 20px; width: 8px; height: 8px; border-radius: 999px; background: currentColor; }
@media (prefers-reduced-motion: reduce) {
  .drape-orb__arm, .drape-orb__ellipse > i { animation: drape-orb-calm 2.4s ease-in-out infinite; }
}
`;

export type OrbitVariant = "pair" | "trail" | "rings" | "atom";

function Arm({
  dots,
  style,
  inner,
}: {
  dots: Record<string, string | number>[];
  style?: CSSProperties;
  inner?: boolean;
}) {
  return (
    <span className={`drape-orb__arm ${inner ? "drape-orb__inner" : ""}`} style={style}>
      {dots.map((d, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed dots.
        <i key={i} className="drape-orb__dot" style={d as CSSProperties} />
      ))}
    </span>
  );
}

export function OrbitLoader({
  variant = "pair",
  label,
  className = "",
}: {
  variant?: OrbitVariant;
  /** Read out to screen readers; without it the loader is decoration. */
  label?: string;
  className?: string;
}) {
  const a11y = label ? { role: "status", "aria-label": label } : { "aria-hidden": true };
  return (
    <span {...a11y} className={`drape-orb ${className}`} data-v={variant}>
      <style href="drapeui-orbit-loader" precedence="drapeui">
        {css}
      </style>
      {variant === "pair" && (
        <>
          <span className="drape-orb__track" />
          <Arm
            style={{ "--e": "cubic-bezier(0.55, 0.15, 0.45, 0.85)" } as CSSProperties}
            dots={[{ "--a": "0deg" }, { "--a": "180deg", "--s": "6px", "--op": 0.55 }]}
          />
        </>
      )}
      {variant === "trail" && (
        <Arm
          style={{ "--d": "1.1s" } as CSSProperties}
          dots={[0, 1, 2, 3, 4].map((i) => ({
            "--a": `${-i * 16}deg`,
            "--s": `${Math.round((8 - i * 1.2) * 10) / 10}px`,
            "--op": Math.round((1 - i * 0.2) * 100) / 100,
          }))}
        />
      )}
      {variant === "rings" && (
        <>
          <span className="drape-orb__track" />
          <span className="drape-orb__track drape-orb__inner" />
          <Arm style={{ "--d": "1.8s" } as CSSProperties} dots={[{ "--s": "7px" }]} />
          <Arm
            inner
            style={{ "--d": "1.1s", "--dir": "reverse" } as CSSProperties}
            dots={[{ "--s": "6px", "--op": 0.6 }]}
          />
        </>
      )}
      {variant === "atom" && (
        <>
          <span className="drape-orb__nucleus" />
          {[0, 60, 120].map((tilt, i) => (
            <span
              key={tilt}
              className="drape-orb__ellipse"
              style={{ "--tilt": `${tilt}deg`, "--delay": `${-i * 0.53}s` } as CSSProperties}
            >
              <i />
            </span>
          ))}
        </>
      )}
    </span>
  );
}
