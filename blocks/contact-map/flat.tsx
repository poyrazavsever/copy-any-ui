import { FRAME } from "./camera";
import { blocks, bridges, door, middle, type Point, parks, water } from "./city";
import s from "./contact-map.module.css";

const path = (list: Point[][]) =>
  list
    .map((p) => {
      let [x, y] = p[0].map(Math.round);
      let d = `M${x} ${y}`;
      for (const q of p.slice(1)) {
        const [nx, ny] = q.map((v) => Math.round(v * 10) / 10);
        const [a, b] = [+(nx - x).toFixed(1), +(ny - y).toFixed(1)];
        d += `l${a}${b < 0 ? "" : " "}${b}`;
        [x, y] = [nx, ny];
      }
      return `${d}z`;
    })
    .join("");
const shown = (p: Point[]) => {
  const [x, y] = middle(p);
  return (
    x > FRAME.x - 40 && x < 620 && (Math.abs(y) < 290 || (Math.abs(y) < 520 && x > -770 && x < 120))
  );
};

/** The map as a plain drawing: there before any script, and enough without one. */
export function FlatMap() {
  const [x, y] = middle(door);
  return (
    <svg
      className={s.flat}
      viewBox={`${FRAME.x} ${FRAME.y} ${FRAME.w} ${FRAME.h}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <path className={s.land} d={path(blocks.filter(shown))} />
      <path className={s.park} d={path(parks)} />
      <path className={s.water} d={path([water])} />
      <path className={s.bridge} d={path(bridges)} />
      <path className={s.house} d={path([door])} />
      <g transform={`translate(${x} ${y})`}>
        <path className={s.house} d="M0 0C-5-13-18-20-18-36a18 18 0 1 1 36 0C18-20 5-13 0 0z" />
        <circle className={s.hole} cy="-36" r="6.5" />
      </g>
    </svg>
  );
}
