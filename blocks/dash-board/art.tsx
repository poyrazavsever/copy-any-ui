import s from "./dash-board.module.css";
import type { Picture } from "./data";

/** Speckles on the clay, the same on every piece. */
function Speckle({ at }: { at: [number, number][] }) {
  return at.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={1.1} fill="#6f6257" />);
}

const pictures: Record<Picture, React.ReactNode> = {
  bowls: (
    <>
      <rect width="280" height="104" fill="#e9e4da" />
      <rect y="78" width="280" height="26" fill="#d9d1c3" />
      <ellipse cx="96" cy="86" rx="46" ry="4" fill="#bfb5a4" />
      <path d="M44 40h104c0 26-18 44-40 45H84C62 84 44 66 44 40Z" fill="#fbf8f1" />
      <path d="M44 40h104c0 5-.7 9.6-2 14-34 7-66 7-100 0-1.3-4.4-2-9-2-14Z" fill="#3f63c9" />
      <Speckle
        at={[
          [70, 66],
          [88, 74],
          [104, 64],
          [120, 72],
          [96, 60],
          [78, 60],
          [128, 62],
        ]}
      />
      <ellipse cx="200" cy="87" rx="38" ry="3.5" fill="#bfb5a4" />
      <path d="M162 62h76c0 14-12 24-28 25h-20c-16-1-28-11-28-25Z" fill="#f0b9a4" />
      <path d="M168 38h64c0 14-9 23-22 24h-20c-13-1-22-10-22-24Z" fill="#fbf8f1" />
      <Speckle
        at={[
          [184, 48],
          [200, 54],
          [214, 46],
          [192, 57],
          [186, 74],
          [206, 78],
          [220, 70],
        ]}
      />
    </>
  ),
  glaze: (
    <>
      <rect width="280" height="104" fill="#dfe8ee" />
      {[
        ["#4f79d8", 28],
        ["#3f63c9", 88],
        ["#3a7f9e", 148],
        ["#2c479c", 208],
      ].map(([fill, x]) => (
        <g key={fill} transform={`translate(${x} 20)`}>
          <rect y="3" width="44" height="66" rx="5" fill="#b9c6d0" />
          <rect width="44" height="66" rx="5" fill="#fbf8f1" />
          <path
            d="M0 5a5 5 0 0 1 5-5h34a5 5 0 0 1 5 5v36c-4 7-8 3-11 3s-4 8-9 8-5-7-9-7-6 5-9 4-4-3-6-6Z"
            fill={fill as string}
          />
          <circle cx="22" cy="9" r="3" fill="#dfe8ee" />
        </g>
      ))}
    </>
  ),
  box: (
    <>
      <rect width="280" height="104" fill="#efe3d3" />
      <rect y="80" width="280" height="24" fill="#e2d2bd" />
      <path d="M86 44h108v44H86Z" fill="#c99a6b" />
      <path d="M86 44h108v9H86Z" fill="#b78656" />
      <path d="M92 44c4-14 14-8 20-16s14 2 22-4 14 6 22 2 10 8 18 6 10 6 14 12Z" fill="#fbf8f1" />
      <path d="M124 14h34v24a6 6 0 0 1-6 6h-22a6 6 0 0 1-6-6Z" fill="#3f63c9" />
      <path d="M158 20h6a8 8 0 0 1 0 16h-6" fill="none" stroke="#3f63c9" strokeWidth="5" />
      <path d="M104 44c8-8 16-2 24-8s18 4 28-1 14 5 20 9Z" fill="#fbf8f1" />
      <path d="M128 62h24v10h-24Z" fill="#efe3d3" />
    </>
  ),
};

export function CardPicture({ name }: { name: Picture }) {
  return (
    <svg
      viewBox="0 0 280 104"
      preserveAspectRatio="xMidYMid slice"
      className={s.picture}
      aria-hidden="true"
    >
      {pictures[name]}
    </svg>
  );
}

/** The potter's seal that lands on a finished card. */
export function Stamp() {
  return (
    <svg viewBox="0 0 96 96" className={s.stamp} aria-hidden="true">
      <circle cx="48" cy="48" r="43" fill="none" stroke="currentColor" strokeWidth="4" />
      <circle cx="48" cy="48" r="35.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M30 49.5 42.5 62 67 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A vase that fills with glaze as cards are finished. */
export function Vase({ level }: { level: number }) {
  const shape =
    "M23 4h18c1 0 1.5.7 1.3 1.600C41 12 41 16 46 21c7 7 11 14 11 24 0 14-8 23-15 27H22C15 68 7 59 7 45c0-10 4-17 11-24 5-5 5-9 3.7-15.400C21.5 4.7 22 4 23 4Z";
  return (
    <svg viewBox="0 0 64 76" className={s.vase} aria-hidden="true">
      <clipPath id="board-vase">
        <path d={shape} />
      </clipPath>
      <path d={shape} className={s.clay} />
      <g clipPath="url(#board-vase)">
        <g className={s.glaze} style={{ transform: `translateY(${70 - level * 66}px)` }}>
          <path d="M-32 3q8-5 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0V90H-32Z" />
        </g>
      </g>
    </svg>
  );
}
