import { memo } from "react";
import s from "./stay-search.module.css";

export const WORLD = { width: 1600, height: 1200 };

/** Names that stay the same size at every zoom. */
export const NAMES = [
  { name: "Lake Tarnholt", x: 915, y: 440, water: true },
  { name: "Fennick", x: 1270, y: 790, water: false },
  { name: "Brask", x: 205, y: 372, water: false },
  { name: "Osk Mill", x: 1010, y: 1110, water: false },
];

type Point = [number, number];
const r = (n: number) => Math.round(n * 10) / 10;

/** A soft closed line through the points. */
function shape(points: Point[]) {
  const n = points.length;
  const at = (i: number) => points[(i + n) % n];
  const curves = points.map((p, i) => {
    const [a, c, d] = [at(i - 1), at(i + 1), at(i + 2)];
    return `C${r(p[0] + (c[0] - a[0]) / 6)} ${r(p[1] + (c[1] - a[1]) / 6)} ${r(c[0] - (d[0] - p[0]) / 6)} ${r(c[1] - (d[1] - p[1]) / 6)} ${c[0]} ${c[1]}`;
  });
  return `M${points[0][0]} ${points[0][1]}${curves.join("")}Z`;
}

const LAKE = shape([
  [430, 262],
  [560, 205],
  [700, 236],
  [790, 330],
  [900, 366],
  [1030, 306],
  [1160, 282],
  [1268, 345],
  [1292, 462],
  [1190, 540],
  [1085, 592],
  [1052, 700],
  [1108, 810],
  [1086, 925],
  [960, 985],
  [838, 925],
  [782, 808],
  [690, 728],
  [560, 718],
  [430, 752],
  [318, 700],
  [296, 590],
  [378, 502],
  [422, 390],
]);
const ISLAND = shape([
  [588, 520],
  [618, 462],
  [678, 440],
  [728, 478],
  [716, 542],
  [650, 578],
]);
const WOODS = [
  shape([
    [0, 440],
    [120, 430],
    [235, 450],
    [300, 400],
    [352, 420],
    [330, 510],
    [250, 590],
    [256, 700],
    [150, 770],
    [0, 760],
  ]),
  shape([
    [470, 905],
    [600, 880],
    [690, 930],
    [700, 1050],
    [780, 1130],
    [700, 1260],
    [480, 1260],
    [400, 1120],
    [400, 980],
  ]),
  shape([
    [1310, 860],
    [1420, 760],
    [1560, 780],
    [1660, 900],
    [1660, 1130],
    [1460, 1120],
    [1330, 1010],
  ]),
  shape([
    [1180, 0],
    [1660, -40],
    [1660, 330],
    [1500, 330],
    [1440, 230],
    [1330, 130],
    [1210, 120],
  ]),
];
const HILLS = [1, 0.74, 0.5, 0.27].map((k) =>
  shape(
    (
      [
        [-190, -60],
        [-60, -130],
        [110, -100],
        [210, 0],
        [140, 90],
        [-40, 110],
        [-180, 60],
      ] as Point[]
    ).map(([x, y]) => [r(210 + x * k), r(150 + y * k)]),
  ),
);
const ROADS = [
  "M-20 440C120 380 260 380 340 300S420 120 560 110 860 90 1010 168s330-30 410 90 20 300-60 400-110 160-120 300 60 200 90 290",
  "M205 372C170 540 200 740 260 850s240 20 400-10 100 220 220 262 260 10 362-62",
];

/** The lake and its land as one flat drawing of 1600 by 1200. */
export const Land = memo(function Land() {
  return (
    <svg
      aria-hidden="true"
      className={s.land}
      height={WORLD.height}
      viewBox={`0 0 ${WORLD.width} ${WORLD.height}`}
      width={WORLD.width}
    >
      <defs>
        <pattern height="34" id="stay-trees" patternUnits="userSpaceOnUse" width="40">
          <path className={s.trees} d="M10 4l7 13H3zM30 21l7 13H23z" />
        </pattern>
      </defs>
      <rect className={s.ground} height="1200" width="1600" />
      {HILLS.map((d) => (
        <path className={s.hill} d={d} key={d} />
      ))}
      {WOODS.map((d) => (
        <g key={d}>
          <path className={s.wood} d={d} />
          <path d={d} fill="url(#stay-trees)" />
        </g>
      ))}
      <path
        className={s.river}
        d="M440 270C380 180 400 90 330 -20M960 975C940 1040 1010 1100 980 1220"
      />
      {ROADS.map((d) => (
        <path className={s.roadEdge} d={d} key={d} />
      ))}
      {ROADS.map((d) => (
        <path className={s.road} d={d} key={d} />
      ))}
      <path className={s.shoal} d={LAKE} />
      <path className={s.lake} d={LAKE} />
      <path className={s.shoal} d={ISLAND} />
      <path className={s.wood} d={ISLAND} />
      <path
        className={s.ferry}
        d="M306 610C420 660 520 640 592 556M722 530C850 620 960 650 1062 676"
      />
      {[
        [306, 610],
        [592, 556],
        [722, 530],
        [1062, 676],
      ].map(([x, y]) => (
        <circle className={s.pier} cx={x} cy={y} key={x} r="7" />
      ))}
    </svg>
  );
});
