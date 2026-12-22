import type { CSSProperties } from "react";

/**
 * A soft mesh of four colours that drift slowly around each other, like light through
 * coloured glass. Each colour is a radial gradient whose centre moves on its own slow loop,
 * so the mix never repeats exactly. Only the paint changes, on one layer. Put it behind a
 * hero, absolutely positioned. Works in server components.
 */
const css = `
@property --mg-x1 { syntax: "<percentage>"; inherits: false; initial-value: 15%; }
@property --mg-y1 { syntax: "<percentage>"; inherits: false; initial-value: 20%; }
@property --mg-x2 { syntax: "<percentage>"; inherits: false; initial-value: 85%; }
@property --mg-y2 { syntax: "<percentage>"; inherits: false; initial-value: 25%; }
@property --mg-x3 { syntax: "<percentage>"; inherits: false; initial-value: 75%; }
@property --mg-y3 { syntax: "<percentage>"; inherits: false; initial-value: 85%; }
@property --mg-x4 { syntax: "<percentage>"; inherits: false; initial-value: 20%; }
@property --mg-y4 { syntax: "<percentage>"; inherits: false; initial-value: 80%; }
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-mg-1 { 50% { --mg-x1: 40%; --mg-y1: 45%; } }
@keyframes drape-mg-2 { 50% { --mg-x2: 60%; --mg-y2: 10%; } }
@keyframes drape-mg-3 { 50% { --mg-x3: 90%; --mg-y3: 55%; } }
@keyframes drape-mg-4 { 50% { --mg-x4: 45%; --mg-y4: 95%; } }
.drape-mesh {
  position: absolute; inset: 0; z-index: -1; pointer-events: none;
  opacity: var(--mg-opacity, 0.7);
  background:
    radial-gradient(40% 50% at var(--mg-x1) var(--mg-y1), var(--mg-a), transparent 70%),
    radial-gradient(45% 50% at var(--mg-x2) var(--mg-y2), var(--mg-b), transparent 70%),
    radial-gradient(45% 55% at var(--mg-x3) var(--mg-y3), var(--mg-c), transparent 70%),
    radial-gradient(40% 50% at var(--mg-x4) var(--mg-y4), var(--mg-d), transparent 70%);
  animation:
    drape-mg-1 calc(var(--mg-period, 20s) * 1) ease-in-out infinite,
    drape-mg-2 calc(var(--mg-period, 20s) * 1.3) ease-in-out infinite,
    drape-mg-3 calc(var(--mg-period, 20s) * 0.9) ease-in-out infinite,
    drape-mg-4 calc(var(--mg-period, 20s) * 1.15) ease-in-out infinite;
}
@media (prefers-reduced-motion: reduce) {
  .drape-mesh { animation: none; }
}
}
`;

interface MeshGradientProps {
  /** Four colours. Defaults to the theme's primary and chart colours. */
  colors?: [string, string, string, string];
  /** How long the slowest loop takes, e.g. "30s". Slower is calmer. */
  period?: string;
  opacity?: number;
  className?: string;
}

export function MeshGradient({ colors, period, opacity, className = "" }: MeshGradientProps) {
  const [a, b, c, d] = colors ?? [
    "var(--primary)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
  ];
  const style = {
    "--mg-a": a,
    "--mg-b": b,
    "--mg-c": c,
    "--mg-d": d,
    ...(period ? { "--mg-period": period } : {}),
    ...(opacity !== undefined ? { "--mg-opacity": opacity } : {}),
  } as CSSProperties;
  return (
    <div aria-hidden className={`drape-mesh ${className}`} style={style}>
      <style href="drapeui-mesh-gradient" precedence="drapeui">
        {css}
      </style>
    </div>
  );
}
