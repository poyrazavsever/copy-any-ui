import type { CSSProperties } from "react";

/**
 * Topographic contour lines behind a section, like a hiking map: rings of uneven loops
 * around a few hills, every fifth one drawn a little heavier. Each hill drifts and turns
 * very slowly on its own loop, so the map seems to shift under the page. One inline SVG
 * whose paths are worked out once, the same on the server and in the browser; only
 * `transform` animates. The middle is cleared under a mask for the text on top. With
 * reduced motion the map holds still.
 */
const css = `
.drape-contours { -webkit-mask-image: radial-gradient(ellipse 60% 55% at 50% 50%, rgb(0 0 0 / 0.25) 25%, #000 90%);
  mask-image: radial-gradient(ellipse 60% 55% at 50% 50%, rgb(0 0 0 / 0.25) 25%, #000 90%); }
.drape-contours g { transform-box: fill-box; transform-origin: center;
  animation: drape-contour var(--ct-t) ease-in-out infinite alternate; }
@keyframes drape-contour { to { transform: translate(var(--ct-x), var(--ct-y)) rotate(var(--ct-r)) scale(1.04); } }
@media (prefers-reduced-motion: reduce) { .drape-contours g { animation: none; } }
`;

interface Hill {
  cx: number;
  cy: number;
  rings: number;
  step: number;
  seed: number;
  drift: { t: string; x: string; y: string; r: string };
}

const HILLS: Hill[] = [
  {
    cx: 140,
    cy: 120,
    rings: 11,
    step: 17,
    seed: 1,
    drift: { t: "38s", x: "24px", y: "16px", r: "6deg" },
  },
  {
    cx: 690,
    cy: 400,
    rings: 13,
    step: 16,
    seed: 2,
    drift: { t: "46s", x: "-28px", y: "-12px", r: "-5deg" },
  },
  {
    cx: 720,
    cy: 40,
    rings: 7,
    step: 18,
    seed: 3,
    drift: { t: "52s", x: "-14px", y: "20px", r: "8deg" },
  },
  {
    cx: 90,
    cy: 470,
    rings: 8,
    step: 17,
    seed: 4,
    drift: { t: "42s", x: "18px", y: "-18px", r: "-7deg" },
  },
];

/** One closed, wobbly ring, rounded to 1 decimal so server and browser agree. */
function ring(h: Hill, k: number) {
  const pts: string[] = [];
  const steps = 90;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r =
      k * h.step +
      Math.sin(a * 3 + h.seed * 1.7 + k * 0.22) * (4 + k * 1.6) +
      Math.sin(a * 5 - h.seed + k * 0.15) * (2 + k * 0.7) +
      Math.sin(a * 2 + h.seed * 2.3) * k * 1.4;
    pts.push(
      `${(h.cx + Math.cos(a) * r).toFixed(1)} ${(h.cy + Math.sin(a) * r * 0.82).toFixed(1)}`,
    );
  }
  return `M${pts.join("L")}Z`;
}

const PATHS = HILLS.map((h) => Array.from({ length: h.rings }, (_, i) => ring(h, i + 1)));

interface ContoursProps {
  /** Line colour. Defaults to the foreground at low strength. */
  color?: string;
  className?: string;
}

export function Contours({
  color = "color-mix(in oklab, var(--foreground) 22%, transparent)",
  className = "",
}: ContoursProps) {
  return (
    <div
      aria-hidden
      className={`drape-contours pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}
    >
      <style href="drapeui-contours" precedence="drapeui">
        {css}
      </style>
      <svg
        aria-hidden
        viewBox="0 0 800 500"
        preserveAspectRatio="xMidYMid slice"
        className="size-full"
        fill="none"
        stroke={color}
      >
        {HILLS.map((h, hi) => (
          <g
            key={h.seed}
            style={
              {
                "--ct-t": h.drift.t,
                "--ct-x": h.drift.x,
                "--ct-y": h.drift.y,
                "--ct-r": h.drift.r,
              } as CSSProperties
            }
          >
            {PATHS[hi].map((d, k) => (
              <path
                // biome-ignore lint/suspicious/noArrayIndexKey: rings of a fixed hill
                key={k}
                d={d}
                strokeWidth={(k + 1) % 5 === 0 ? 1.6 : 0.8}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
