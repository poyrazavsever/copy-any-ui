import type { CSSProperties } from "react";

/**
 * A field of tiny pixel arrows drifting up and to the right, brightest near the horizon and
 * fading out behind the headline, with a light rising from the bottom edge. Pure CSS: an
 * SVG tile as a background, a mask for the shape, one slow transform for the drift.
 */
// Two pixel arrows, "↗" and "→"; turned in quarter turns they give all eight directions
// and stay on the pixel grid.
const DIAGONAL = [
  [3, 0],
  [2, 0],
  [3, 1],
  [2, 1],
  [1, 2],
  [0, 3],
];
const STRAIGHT = [
  [0, 2],
  [1, 2],
  [2, 2],
  [3, 2],
  [4, 2],
  [3, 1],
  [3, 3],
  [2, 0],
  [2, 4],
];

const CELL = 24;
const COLS = 6;

/** A stable shuffle of directions, so the server and the browser draw the same field. */
function direction(i: number) {
  const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return Math.floor((n - Math.floor(n)) * 8);
}

function arrowAt(x: number, y: number, dir: number) {
  const pixels = dir % 2 === 0 ? DIAGONAL : STRAIGHT;
  const turn = Math.floor(dir / 2) * 90;
  const half = dir % 2 === 0 ? 4 : 5;
  const cx = x + half;
  const cy = y + half;
  const rects = pixels
    .map(([dx, dy]) => `<rect x='${x + dx * 2}' y='${y + dy * 2}' width='1.6' height='1.6'/>`)
    .join("");
  return `<g transform='rotate(${turn} ${cx} ${cy})'>${rects}</g>`;
}

const SIZE = CELL * COLS;
const tile = (fill: string) => {
  let arrows = "";
  for (let i = 0; i < COLS * COLS; i++) {
    arrows += arrowAt((i % COLS) * CELL + 8, Math.floor(i / COLS) * CELL + 8, direction(i));
  }
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${SIZE}' height='${SIZE}' fill='${fill}'>${arrows}</svg>`;
};

const css = `
@keyframes drape-pixel-drift { to { transform: translate3d(${SIZE}px, -${SIZE}px, 0); } }
.drape-pixels { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.drape-pixels__arrows {
  position: absolute; inset: -${SIZE}px;
  background-image: url("data:image/svg+xml;utf8,${tile("%2356aff8")}");
  background-size: ${SIZE}px ${SIZE}px;
  opacity: 0.4;
  animation: drape-pixel-drift 60s linear infinite;
}
.drape-pixels__mask {
  position: absolute; inset: 0;
  -webkit-mask-image:
    radial-gradient(ellipse 38% 34% at 50% 42%, transparent 0%, transparent 60%, #000 100%),
    linear-gradient(to bottom, transparent 5%, rgb(0 0 0 / 0.5) 35%, #000 70%);
  -webkit-mask-composite: source-in;
  mask-image:
    radial-gradient(ellipse 38% 34% at 50% 42%, transparent 0%, transparent 60%, #000 100%),
    linear-gradient(to bottom, transparent 5%, rgb(0 0 0 / 0.5) 35%, #000 70%);
  mask-composite: intersect;
}
.drape-pixels__bright {
  position: absolute; inset: 0;
  -webkit-mask-image: radial-gradient(ellipse 65% 38% at 50% 100%, #000 0%, rgb(0 0 0 / 0.5) 45%, transparent 100%);
  mask-image: radial-gradient(ellipse 65% 38% at 50% 100%, #000 0%, rgb(0 0 0 / 0.5) 45%, transparent 100%);
}
.drape-pixels__bright > .drape-pixels__arrows {
  background-image: url("data:image/svg+xml;utf8,${tile("%23d8f3ff")}");
  opacity: 0.7;
}
.drape-pixels__horizon {
  position: absolute; inset: auto -20% -1px -20%; height: 75%;
  background:
    radial-gradient(ellipse 70% 62% at 50% 100%, rgb(240 250 255 / 1) 0%, rgb(190 230 240 / 0.9) 10%, rgb(110 190 250 / 0.7) 24%, rgb(46 93 185 / 0.5) 44%, rgb(9 32 84 / 0.4) 64%, transparent 90%);
}
@media (prefers-reduced-motion: reduce) {
  .drape-pixels__arrows { animation: none; }
}
`;

export function PixelField({
  className = "",
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div aria-hidden className={`drape-pixels ${className}`} style={style}>
      <style href="drapeui-site-pixels" precedence="drapeui">
        {css}
      </style>
      <div className="drape-pixels__horizon" />
      <div className="drape-pixels__mask">
        <div className="drape-pixels__arrows" />
      </div>
      <div className="drape-pixels__bright">
        <div className="drape-pixels__arrows" />
      </div>
    </div>
  );
}
