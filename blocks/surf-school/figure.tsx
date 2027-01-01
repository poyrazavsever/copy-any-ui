import s from "./surf-school.module.css";

type Point = [number, number];
const line = (...points: Point[]) => `M${points.map((p) => p.join(" ")).join("L")}`;

/** One moment of standing up, seen from the side. The top of the board is y 0. */
export type Pose = {
  head: Point;
  neck: Point;
  hip: Point;
  legs: [Point, Point][];
  arms: [Point, Point][];
};

export const POSES: Pose[] = [
  {
    head: [54, -36],
    neck: [34, -22],
    hip: [-22, -13],
    legs: [
      [
        [-66, -8],
        [-108, -8],
      ],
    ],
    arms: [
      [
        [52, -4],
        [44, 24],
      ],
    ],
  },
  {
    head: [52, -74],
    neck: [32, -60],
    hip: [-18, -17],
    legs: [
      [
        [-62, -8],
        [-104, -8],
      ],
    ],
    arms: [
      [
        [26, -32],
        [32, -6],
      ],
    ],
  },
  {
    head: [50, -84],
    neck: [28, -74],
    hip: [-24, -58],
    legs: [
      [
        [-14, -14],
        [-56, -8],
      ],
      [
        [14, -46],
        [8, -8],
      ],
    ],
    arms: [
      [
        [34, -42],
        [34, -6],
      ],
    ],
  },
  {
    head: [12, -142],
    neck: [4, -120],
    hip: [-8, -70],
    legs: [
      [
        [-40, -44],
        [-44, -8],
      ],
      [
        [30, -50],
        [32, -8],
      ],
    ],
    arms: [
      [
        [-26, -106],
        [-52, -94],
      ],
      [
        [32, -108],
        [60, -106],
      ],
    ],
  },
];

export function Surfer({ pose }: { pose: Pose }) {
  return (
    <g className={s.surfer}>
      {pose.legs.map((l) => (
        <path key={l.join()} d={line(pose.hip, ...l)} strokeWidth="16" />
      ))}
      <path d={line(pose.hip, pose.neck)} strokeWidth="25" />
      {pose.arms.map((a) => (
        <path key={a.join()} d={line(pose.neck, ...a)} strokeWidth="11" />
      ))}
      <circle cx={pose.head[0]} cy={pose.head[1]} r="12" />
    </g>
  );
}

/** A person seen from the front, in centimetres, feet on 0 0. */
export function Person({ cm, kilos }: { cm: number; kilos: number }) {
  const h = cm / 100;
  const wide = Math.sqrt(kilos / (22 * h * h));
  const head = 6.4 + cm * 0.034;
  const shoulder = cm * 0.1 * (0.6 + wide * 0.4);
  const neck = cm * 0.8;
  const hip = cm * 0.48;
  return (
    <g className={s.surfer}>
      <circle cx="0" cy={-(cm - head)} r={head} />
      <path
        d={line([-shoulder, -neck], [-shoulder * 1.45, -cm * 0.62], [-shoulder * 1.5, -cm * 0.45])}
        strokeWidth={cm * 0.052 * wide}
      />
      <path
        d={line([shoulder, -neck], [shoulder * 1.45, -cm * 0.62], [shoulder * 1.5, -cm * 0.45])}
        strokeWidth={cm * 0.052 * wide}
      />
      <path
        d={`${line([-shoulder * 0.55, -neck], [-shoulder * 0.45, -hip], [shoulder * 0.45, -hip], [shoulder * 0.55, -neck])}Z`}
        className={s.torso}
        strokeWidth={cm * 0.085 * wide}
      />
      <path
        d={line([-cm * 0.042, -hip], [-cm * 0.05, -cm * 0.036])}
        strokeWidth={cm * 0.075 * wide}
      />
      <path
        d={line([cm * 0.042, -hip], [cm * 0.05, -cm * 0.036])}
        strokeWidth={cm * 0.075 * wide}
      />
    </g>
  );
}

/** A soft board standing on its tail, in centimetres, tail on 0 0. */
export function standing(cm: number) {
  const w = 24 + cm * 0.018;
  return `M${-w * 0.55} 0H${w * 0.55}C${w} ${-cm * 0.22} ${w * 1.08} ${-cm * 0.62} ${w * 0.72} ${-cm * 0.84}C${w * 0.5} ${-cm * 0.96} ${w * 0.16} ${-cm} 0 ${-cm}C${-w * 0.16} ${-cm} ${-w * 0.5} ${-cm * 0.96} ${-w * 0.72} ${-cm * 0.84}C${-w * 1.08} ${-cm * 0.62} ${-w} ${-cm * 0.22} ${-w * 0.55} 0Z`;
}
