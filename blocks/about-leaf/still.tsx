import s from "./about-leaf.module.css";

/*
 * The same plants as a drawing, out of focus behind the mist. It is on the page from the first byte and
 * stays until the graphics card has made its picture, or for good without one.
 */

const LONG = 100;
/** The outline of the leaf in plants.ts, without its cuts. */
const half = (x: number) =>
  50 * Math.max(0, Math.sin(Math.PI * Math.min(1, (x + 0.17) / 1.21) ** 0.6)) ** 0.56;
const rim = [-1, 1]
  .flatMap((side) =>
    Array.from({ length: 41 }, (_, i) => {
      const x = -0.17 + (1.21 * (side < 0 ? i : 40 - i)) / 40;
      return `${(x * LONG).toFixed(1)} ${(side * half(x)).toFixed(1)}`;
    }),
  )
  .join("L");
/** A line from the middle rib to the rim; `from` skips its beginning. */
const lines = (starts: number[], from: number, over = 1) =>
  starts
    .flatMap((a) =>
      [-1, 1].map((side) => {
        const end = a + 0.17 * (1 - a * 0.35);
        const y = side * half(end) * over;
        const x0 = a + (end - a) * from * 0.4;
        return `M${(x0 * LONG).toFixed(1)} ${(y * from).toFixed(1)}Q${((a + (end - a) * 0.36) * LONG).toFixed(1)} ${(y * 0.6).toFixed(1)} ${(end * LONG).toFixed(1)} ${y.toFixed(1)}`;
      }),
    )
    .join("");
const ribs = lines([0.09, 0.21, 0.34, 0.47, 0.6, 0.73], 0);
const cuts = lines([0.15, 0.27, 0.4, 0.53, 0.66], 0.32, 1.06);

type Leaf = [x: number, y: number, long: number, turn: number, fresh?: boolean];
type View = { w: number; h: number; unit: number; foot: [number, number]; leaves: Leaf[] };

const wide: View = {
  w: 1440,
  h: 900,
  unit: 1008,
  foot: [0.74, 1.12],
  leaves: [
    [0.78, 0.3, 0.46, -58, true],
    [0.87, 0.58, 0.56, -8],
    [0.67, 0.5, 0.66, -157],
    [0.7, 0.84, 0.44, 158, true],
  ],
};
const tall: View = {
  w: 390,
  h: 844,
  unit: 526,
  foot: [0.72, 1.1],
  leaves: [
    [0.86, 0.36, 0.46, -64, true],
    [0.62, 0.52, 0.6, -150],
    [0.8, 0.62, 0.52, 16],
  ],
};

function Scene({ view, id }: { view: View; id: string }) {
  const { w, h, unit, foot, leaves } = view;
  return (
    <svg
      className={s.still}
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <mask id={`${id}-cut`} x="-20" y="-60" width="130" height="120" maskUnits="userSpaceOnUse">
          <path d="M-20-60H110V60H-20Z" fill="#fff" />
          <path d={cuts} fill="none" stroke="#000" strokeWidth="3" strokeLinecap="round" />
        </mask>
        <linearGradient
          id={`${id}-deep`}
          x1="0"
          y1="-50"
          x2="0"
          y2="50"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#437450" />
          <stop offset="0.49" stopColor="#2b5a42" />
          <stop offset="0.5" stopColor="#41724f" />
          <stop offset="1" stopColor="#2b5a42" />
        </linearGradient>
        <linearGradient
          id={`${id}-fresh`}
          x1="0"
          y1="-50"
          x2="0"
          y2="50"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#5a7f4a" />
          <stop offset="0.49" stopColor="#456b3f" />
          <stop offset="0.5" stopColor="#587d49" />
          <stop offset="1" stopColor="#456b3f" />
        </linearGradient>
      </defs>
      {leaves.map(([x, y, long, turn, fresh]) => (
        <g key={`${x}${y}`}>
          <path
            d={`M${foot[0] * w} ${foot[1] * h}Q${(foot[0] + (x - foot[0]) * 0.15) * w} ${(y + (foot[1] - y) * 0.25) * h} ${x * w} ${y * h}`}
            fill="none"
            stroke="#4b7348"
            strokeWidth={unit * 0.011}
          />
          <g
            transform={`translate(${x * w} ${y * h}) rotate(${turn}) scale(${(long * unit) / LONG})`}
          >
            <g mask={`url(#${id}-cut)`}>
              <path d={`M${rim}Z`} fill={`url(#${id}-${fresh ? "fresh" : "deep"})`} />
              <path d={ribs} fill="none" stroke="#698d64" strokeWidth="0.7" />
              <path d="M0 0H103" stroke="#698d64" strokeWidth="1.2" />
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
}

export function Still() {
  return (
    <>
      <Scene view={wide} id="leaf-wide" />
      <Scene view={tall} id="leaf-tall" />
    </>
  );
}
