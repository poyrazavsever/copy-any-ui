import type { CSSProperties } from "react";

/**
 * A checkerboard behind a section with a wave rolling through it: each square shrinks and
 * grows a moment after its neighbour, corner to corner, so a diagonal swell crosses the
 * board again and again. Only the dark squares are drawn, each its own element animating
 * `transform`, and the middle is faded under a mask for the text on top. Pure CSS. With
 * reduced motion it's a still checkerboard.
 */
const css = `
.drape-checker { -webkit-mask-image: radial-gradient(ellipse 58% 55% at 50% 50%, rgb(0 0 0 / 0.2) 30%, #000 95%);
  mask-image: radial-gradient(ellipse 58% 55% at 50% 50%, rgb(0 0 0 / 0.2) 30%, #000 95%); }
.drape-checker__board { position: absolute; left: 50%; top: 50%; display: grid;
  grid-template-columns: repeat(var(--ck-cols), var(--ck-cell)); grid-auto-rows: var(--ck-cell);
  transform: translate(-50%, -50%); }
.drape-checker__board > i { background: var(--ck-color); border-radius: 2px;
  animation: drape-checker var(--ck-t, 3.2s) ease-in-out infinite; animation-delay: calc(var(--d) * -90ms); }
@keyframes drape-checker { 0%, 100% { transform: scale(1); } 50% { transform: scale(0.3) rotate(45deg); } }
@media (prefers-reduced-motion: reduce) { .drape-checker__board > i { animation: none; } }
`;

const COLS = 30;
const ROWS = 18;
const SQUARES = Array.from({ length: COLS * ROWS }, (_, i) => ({
  r: Math.floor(i / COLS),
  c: i % COLS,
})).filter((s) => (s.r + s.c) % 2 === 0);

interface CheckerWaveProps {
  /** Square size in px. */
  cell?: number;
  /** Square colour. Defaults to the foreground at low strength. */
  color?: string;
  className?: string;
}

export function CheckerWave({
  cell = 36,
  color = "color-mix(in oklab, var(--foreground) 9%, transparent)",
  className = "",
}: CheckerWaveProps) {
  return (
    <div
      aria-hidden
      className={`drape-checker pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}
    >
      <style href="drapeui-checker-wave" precedence="drapeui">
        {css}
      </style>
      <div
        className="drape-checker__board"
        style={
          { "--ck-cols": COLS, "--ck-cell": `${cell}px`, "--ck-color": color } as CSSProperties
        }
      >
        {SQUARES.map((s) => (
          <i
            key={`${s.r}-${s.c}`}
            style={
              {
                gridRow: s.r + 1,
                gridColumn: s.c + 1,
                "--d": COLS + ROWS - (s.r + s.c),
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
