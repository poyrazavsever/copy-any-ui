import s from "./find-branch.module.css";
import { type Line, PLAN, type Point } from "./shops";

const RIVER =
  "M255 -60C270 90 350 170 425 235C520 318 566 380 560 470C554 560 590 610 690 622C800 636 900 640 960 740C1010 830 1080 950 1190 1070";
const RING =
  "M600 178C790 172 905 205 965 330C1015 440 1000 600 930 720C860 832 740 850 590 846C420 842 300 822 232 706C176 604 186 430 246 322C312 208 430 184 600 178Z";

/** Straight streets with rounded corners, the way a tram map draws them. */
function bend(points: [number, number][], r = 34) {
  let d = `M${points[0].join(" ")}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const near = ([a, b]: [number, number]) => {
      const t = r / Math.hypot(a - x, b - y);
      return `${(x + (a - x) * t).toFixed(1)} ${(y + (b - y) * t).toFixed(1)}`;
    };
    d += `L${near(points[i - 1])}Q${x} ${y} ${near(points[i + 1])}`;
  }
  return `${d}L${points[points.length - 1].join(" ")}`;
}

const TRAMS: Record<Line, string> = {
  1: bend([
    [-40, 180],
    [150, 180],
    [262, 292],
    [400, 430],
    [675, 430],
    [830, 585],
    [1240, 585],
  ]),
  2: bend([
    [660, -40],
    [660, 415],
    [700, 455],
    [700, 655],
    [790, 745],
    [790, 1040],
  ]),
  3: bend([
    [-40, 780],
    [240, 780],
    [330, 690],
    [330, 525],
    [425, 430],
    [570, 285],
    [1080, 285],
    [1240, 125],
  ]),
};

const AVENUES = [
  "M-20 500L425 430L600 350L745 215L860 -20",
  "M600 -20L600 350L700 455L1220 350",
  "M425 430L455 545L330 690L170 1020",
  "M455 545L545 755L560 1020",
  "M700 455L900 580L1220 760",
  "M330 690L545 755L790 745L1010 960",
  "M262 292L110 -20",
  "M545 755L700 455",
];

/** River, ring road, streets and trams. Purely a picture: names and pins are HTML on top. */
export function City({ lines, from, to }: { lines: Line[]; from: Point; to?: Point }) {
  return (
    <svg
      className={s.city}
      viewBox={`0 0 ${PLAN.width} ${PLAN.height}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern
          id="fb-old"
          width="46"
          height="34"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-20)"
        >
          <path className={s.block} d="M3 3H43V31H3Z" />
        </pattern>
        <pattern
          id="fb-east"
          width="74"
          height="44"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(12)"
        >
          <path className={s.block} d="M4 4H70V40H4Z" />
        </pattern>
        <pattern
          id="fb-outer"
          width="104"
          height="66"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-9)"
        >
          <path className={s.block} d="M5 5H99V61H5Z" />
        </pattern>
      </defs>
      <path fill="url(#fb-outer)" d="M0 0H1200V1000H0Z" />
      <path className={s.land} d={RING} />
      <path fill="url(#fb-old)" d={RING} />
      <path
        className={s.land}
        d="M700 455L1000 390L1000 610L900 640L690 622L600 580L640 450L600 350L745 190L950 280L1000 390Z"
      />
      <path
        fill="url(#fb-east)"
        d="M600 350L700 235L745 190L945 285L990 420L975 620L900 650L690 622L590 580L640 450Z"
      />
      <path className={s.park} d="M650 30L835 30L790 140L700 160L650 145Z" />
      <path className={s.park} d="M70 545L165 535L172 690L100 742L50 690Z" />
      <path className={s.bank} d={RIVER} />
      <path className={s.dockEdge} d="M856 645V772" />
      <path className={s.river} d={RIVER} />
      <path className={s.basin} d="M856 645V762" />
      {AVENUES.map((d) => (
        <path key={d} className={s.avenue} d={d} />
      ))}
      <path className={s.ringEdge} d={RING} />
      <path className={s.ring} d={RING} />
      {([1, 2, 3] as const).map((n) => (
        <path key={n} className={s.tram} data-on={lines.includes(n) || undefined} d={TRAMS[n]} />
      ))}
      <g className={s.mapWords}>
        <text>
          <textPath href="#fb-river-path" startOffset="59%">
            River Tarrel
          </textPath>
        </text>
        <text className={s.ringWord}>
          <textPath href="#fb-ring-path" startOffset="30%">
            Ring Road
          </textPath>
        </text>
      </g>
      <path id="fb-river-path" className={s.guide} d={RIVER} transform="translate(0 7)" />
      <path
        id="fb-ring-path"
        className={s.guide}
        d="M400 814C465 836 530 844 590 846C690 848 750 842 800 826"
        transform="translate(0 7)"
      />
      {to && (
        <line
          key={`${from.x}-${from.y}-${to.x}-${to.y}`}
          className={s.way}
          x1={from.x}
          y1={from.y}
          x2={to.x}
          y2={to.y}
        />
      )}
    </svg>
  );
}
