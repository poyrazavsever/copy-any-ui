import { useId } from "react";
import type { Picture } from "./pictures";

/** A wooden reel lying on its side; the thread gets thinner with every stitch. */
export function Reel({ colour, left }: { colour: string; left: number }) {
  const id = useId();
  const h = 32 + 34 * left;
  return (
    <svg viewBox="0 0 132 100" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}w`} x2="0" y2="1">
          <stop stopColor="#c48d4f" />
          <stop offset=".3" stopColor="#f6d9a6" />
          <stop offset="1" stopColor="#a56f36" />
        </linearGradient>
        <linearGradient id={`${id}t`} x2="0" y2="1">
          <stop stopOpacity=".32" />
          <stop offset=".3" stopColor="#fff" stopOpacity=".34" />
          <stop offset=".55" stopOpacity="0" />
          <stop offset="1" stopOpacity=".42" />
        </linearGradient>
        <pattern
          id={`${id}p`}
          width="5"
          height="100"
          patternUnits="userSpaceOnUse"
          patternTransform="skewX(-4)"
        >
          <path d="M.6 0v100" stroke="#000" strokeOpacity=".26" strokeWidth="1.2" />
          <path d="M2.700 0v100" stroke="#fff" strokeOpacity=".2" />
        </pattern>
      </defs>
      <rect x="14" y="16" width="112" height="78" rx="14" fill="#5a3512" opacity=".28" />
      <rect x="24" y="36" width="84" height="28" fill={`url(#${id}w)`} />
      <g>
        {[colour, `url(#${id}p)`, `url(#${id}t)`].map((fill) => (
          <rect key={fill} x="25" y={50 - h / 2} width="82" height={h} rx="5" fill={fill} />
        ))}
      </g>
      {[8, 104].map((x) => (
        <g key={x}>
          <rect x={x} y="8" width="20" height="84" rx="7" fill={`url(#${id}w)`} />
          <path d={`M${x + 6} 14v72M${x + 13} 11v78`} stroke="#8a5a28" strokeOpacity=".3" />
        </g>
      ))}
    </svg>
  );
}

export function Chalk() {
  return (
    <svg viewBox="0 0 132 100" aria-hidden="true">
      <path d="M26 74 98 20l18 22-70 50q-16 4-20-18Z" fill="#5a3512" opacity=".28" />
      <path d="M20 66 90 12q12-4 20 8t2 18L42 88Q22 88 20 66Z" fill="#6f97d6" />
      <path d="M20 66 90 12q12-4 20 8L40 74Q28 78 20 66Z" fill="#a9c6f2" />
      <path d="M20 66q8 12 20 8 6 8 2 14-20 0-22-22Z" fill="#4f78ba" />
    </svg>
  );
}

export function MiniHoop({
  picture,
  number,
  done,
}: {
  picture: Picture;
  number: number;
  done: boolean;
}) {
  const { size, rows, threads } = picture;
  const k = 34 / size;
  return (
    <svg viewBox="0 0 64 68" aria-hidden="true">
      <rect x="26" y="1" width="14" height="6" rx="2" fill="#b98a35" />
      <circle cx="32" cy="36" r="29.500" fill="#dca765" />
      <circle cx="32" cy="36" r="27" fill="#f3d6a3" />
      <circle cx="32" cy="36" r="24.500" fill="#f5eee0" />
      {done ? (
        rows.flatMap((r, y) =>
          [...r].map((c, x) =>
            c === "." ? null : (
              <rect
                // biome-ignore lint/suspicious/noArrayIndexKey: squares of a fixed drawing
                key={`${x}-${y}`}
                x={15 + x * k}
                y={19 + y * k}
                width={k + 0.1}
                height={k + 0.1}
                fill={threads[+c - 1].colour}
              />
            ),
          ),
        )
      ) : (
        <text x="32" y="43" textAnchor="middle" fontSize="20">
          {number}
        </text>
      )}
    </svg>
  );
}
