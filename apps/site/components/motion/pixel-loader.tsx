import type { CSSProperties } from "react";

/**
 * A small dot-matrix that lights its cells in a pattern: a snake that winds row by row, a
 * ripple from the centre, a diagonal sweep, rain, a spiral, a cross, a scan line, a checker
 * blink or the four corners closing in. Every cell runs the same short flash; the pattern is
 * only the order, written as a negative delay, so the loop is already mid-way on first paint.
 * Cells are `currentColor`, so it takes the colour of the text around it. With reduced
 * motion every cell breathes together, slowly.
 */
const css = `
@keyframes drape-px { 0% { opacity: var(--px-dim, 0.16); } 14% { opacity: 1; } 46%, 100% { opacity: var(--px-dim, 0.16); } }
@keyframes drape-px-calm { 0%, 100% { opacity: 0.3; } 50% { opacity: 0.85; } }
.drape-px { display: inline-grid; gap: var(--px-gap, 2px); grid-template-columns: repeat(var(--px-n), var(--px-size, 4px)); flex: none; }
.drape-px > i { width: var(--px-size, 4px); height: var(--px-size, 4px); border-radius: var(--px-radius, 1px); background: currentColor;
  opacity: var(--px-dim, 0.16);
  animation: drape-px var(--px-dur, 1.4s) linear infinite;
  animation-delay: calc(var(--o) * var(--px-dur, 1.4s) - var(--px-dur, 1.4s)); }
.drape-px > i[data-off] { animation: none; opacity: calc(var(--px-dim, 0.16) * 0.5); }
.drape-px[data-paused] > i { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) {
  .drape-px > i, .drape-px > i[data-off] { animation: drape-px-calm 2.4s ease-in-out infinite; animation-delay: 0s; }
}
`;

export type PixelPattern =
  "snake" | "ripple" | "diagonal" | "rain" | "spiral" | "cross" | "scan" | "checker" | "corners";

export const PIXEL_PATTERNS: PixelPattern[] = [
  "snake",
  "ripple",
  "diagonal",
  "rain",
  "spiral",
  "cross",
  "scan",
  "checker",
  "corners",
];

/** The spiral walk from the outside in, as an index per cell. */
function spiralOrder(n: number) {
  const out = new Array<number>(n * n).fill(0);
  let top = 0;
  let left = 0;
  let bottom = n - 1;
  let right = n - 1;
  let k = 0;
  while (top <= bottom && left <= right) {
    for (let x = left; x <= right; x++) out[top * n + x] = k++;
    top++;
    for (let y = top; y <= bottom; y++) out[y * n + right] = k++;
    right--;
    if (top <= bottom) for (let x = right; x >= left; x--) out[bottom * n + x] = k++;
    bottom--;
    if (left <= right) for (let y = bottom; y >= top; y--) out[y * n + left] = k++;
    left++;
  }
  return out;
}

/** Where in the loop each cell lights, from 0 to 1; null leaves the cell dim. */
function orderFor(pattern: PixelPattern, n: number): (number | null)[] {
  const c = (n - 1) / 2;
  const total = n * n;
  const spiral = pattern === "spiral" ? spiralOrder(n) : [];
  const cells: (number | null)[] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let o: number | null;
      switch (pattern) {
        case "snake":
          o = (y * n + (y % 2 ? n - 1 - x : x)) / total;
          break;
        case "ripple":
          o = (Math.hypot(x - c, y - c) / (Math.hypot(c, c) + 1)) * 0.8;
          break;
        case "diagonal":
          o = ((x + y) / (2 * n - 1)) * 0.8;
          break;
        case "rain":
          o = (y / n + ((x * 3) % n) / n) % 1;
          break;
        case "spiral":
          o = spiral[y * n + x] / total;
          break;
        case "cross": {
          const onArm = Math.abs(x - c) < 0.6 || Math.abs(y - c) < 0.6;
          o = onArm ? (Math.max(Math.abs(x - c), Math.abs(y - c)) / (c + 1)) * 0.7 : null;
          break;
        }
        case "scan":
          o = (x / n) * 0.75;
          break;
        case "checker":
          o = (x + y) % 2 ? 0.5 : 0;
          break;
        case "corners":
          o = ((Math.min(x, n - 1 - x) + Math.min(y, n - 1 - y)) / (2 * c + 1)) * 0.8;
          break;
      }
      cells.push(o === null ? null : Math.round(o * 1000) / 1000);
    }
  }
  return cells;
}

type PixelLoaderProps = {
  pattern?: PixelPattern;
  /** Cells per side. */
  size?: number;
  /** Cell size, gap and corner radius as CSS lengths. */
  cell?: string;
  gap?: string;
  radius?: string;
  /** Seconds per loop. */
  duration?: number;
  paused?: boolean;
  /** Read out to screen readers; without it the matrix is decoration. */
  label?: string;
  className?: string;
};

export function PixelLoader({
  pattern = "snake",
  size = 5,
  cell,
  gap,
  radius,
  duration,
  paused,
  label,
  className = "",
}: PixelLoaderProps) {
  const style = {
    "--px-n": size,
    ...(cell ? { "--px-size": cell } : {}),
    ...(gap ? { "--px-gap": gap } : {}),
    ...(radius ? { "--px-radius": radius } : {}),
    ...(duration ? { "--px-dur": `${duration}s` } : {}),
  } as CSSProperties;
  const a11y = label ? { role: "status", "aria-label": label } : { "aria-hidden": true };
  return (
    <span
      {...a11y}
      className={`drape-px ${className}`}
      style={style}
      data-paused={paused || undefined}
    >
      <style href="drapeui-pixel-loader" precedence="drapeui">
        {css}
      </style>
      {orderFor(pattern, size).map((o, i) => (
        <i
          // biome-ignore lint/suspicious/noArrayIndexKey: the cells are a fixed grid.
          key={i}
          data-off={o === null || undefined}
          style={o === null ? undefined : ({ "--o": o } as CSSProperties)}
        />
      ))}
    </span>
  );
}
