import type { ReactNode } from "react";
import type { DishId } from "./journey";

/* Everything seen from above, each drawn into a square from 0 to 200. */
const plate = (
  <>
    <circle cx="100" cy="100" r="92" fill="#fffaf0" />
    <circle cx="100" cy="100" r="64" fill="none" stroke="#e6dcc6" strokeWidth="2" />
  </>
);
const dill = (x: number, y: number, a: number) => (
  <path
    key={`${x}-${y}`}
    transform={`translate(${x} ${y}) rotate(${a})`}
    d="M0 9V-9M0 3L-5-2M0 3L5-2M0-3L-4-8M0-3L4-8"
    fill="none"
    stroke="#2f7d4a"
    strokeWidth="2.2"
    strokeLinecap="round"
  />
);

const drawings: Record<DishId, ReactNode> = {
  soup: (
    <>
      {plate}
      <circle cx="100" cy="100" r="68" fill="#1c4f8f" />
      <circle cx="100" cy="100" r="59" fill="#dfe3a0" />
      <path
        d="M62 96c12-22 42-30 62-16s18 42-4 50-40-4-38-20 18-22 28-14"
        fill="none"
        stroke="#c98a35"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {[
        [80, 70],
        [128, 120],
        [94, 134],
        [132, 84],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="6" fill="none" stroke="#5f9a49" strokeWidth="3.5" />
      ))}
    </>
  ),
  dumplings: (
    <>
      {plate}
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <g key={a} transform={`rotate(${a} 100 100) translate(100 58) rotate(16)`}>
          <path d="M-22 6C-20-14 20-14 22 6 14 12-14 12-22 6Z" fill="#f0d49c" />
          <path d="M-22 6C-14 12 14 12 22 6 18 17-18 17-22 6Z" fill="#dcb573" />
          <path
            d="M-12-3l2 9M0-6v10M12-3l-2 9"
            stroke="#dcb573"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      ))}
      <circle cx="100" cy="100" r="19" fill="#fff" stroke="#e6dcc6" strokeWidth="2" />
      {[dill(96, 98, 20), dill(107, 104, 100)]}
    </>
  ),
  trout: (
    <>
      {plate}
      <path
        d="M36 92c24-34 78-34 106-6l20-15c-4 14-4 24 2 38l-23-12c-28 24-82 24-105-5Z"
        fill="#e8825e"
      />
      <path
        d="M48 91c26-16 60-16 88 0M56 100c22 10 50 10 72-2"
        fill="none"
        stroke="#f7b295"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {[
        [66, 140],
        [92, 150],
        [118, 144],
      ].map(([x, y]) => (
        <ellipse key={x} cx={x} cy={y} rx="14" ry="11" fill="#f2cf6b" />
      ))}
      {[
        [84, 48],
        [104, 43],
        [124, 49],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="11" fill="#bfe0a0" />
          <circle cx={x} cy={y} r="11" fill="none" stroke="#3b8a4c" strokeWidth="3" />
        </g>
      ))}
      {[dill(80, 134, 10), dill(108, 152, 70)]}
    </>
  ),
  pears: (
    <>
      {plate}
      <path
        d="M100 44c13 0 15 16 19 30 5 17 23 26 23 47 0 23-18 35-42 35s-42-12-42-35c0-21 18-30 23-47 4-14 6-30 19-30Z"
        fill="#dd9a3f"
      />
      <path
        d="M100 62c6 0 8 13 11 23 4 14 17 20 17 36 0 15-12 23-28 23s-28-8-28-23c0-16 13-22 17-36 3-10 5-23 11-23Z"
        fill="#f6d791"
      />
      <ellipse cx="100" cy="118" rx="9" ry="13" fill="#b8742c" />
      <path
        d="M100 44c-1-8 3-13 8-16"
        stroke="#6b4423"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      {[
        [52, 90],
        [148, 92],
        [60, 148],
        [144, 146],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="7" fill="#9a5f2c" />
      ))}
    </>
  ),
  cocoa: (
    <>
      <circle cx="100" cy="100" r="76" fill="#fffaf0" />
      <path
        d="M144 84c24-12 40 0 38 16s-20 26-38 16"
        fill="none"
        stroke="#c9382f"
        strokeWidth="12"
      />
      <circle cx="100" cy="100" r="54" fill="#c9382f" />
      <circle cx="100" cy="100" r="45" fill="#6b3a24" />
      <path
        d="M100 74c16 2 26 14 24 28s-16 22-28 18-18-16-10-24 20-2 18 6"
        fill="none"
        stroke="#e9c9a4"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </>
  ),
  breakfast: (
    <>
      <rect x="8" y="26" width="184" height="148" rx="22" fill="#2b5fa8" />
      <circle cx="70" cy="104" r="50" fill="#fffaf0" />
      <path
        d="M42 98c0-16 14-24 28-24s28 8 28 24c0 8-4 10-4 16v14H46v-14c0-6-4-8-4-16Z"
        fill="#c98a43"
      />
      <path
        d="M49 98c0-11 10-17 21-17s21 6 21 17c0 6-4 9-4 14v9H53v-9c0-5-4-8-4-14Z"
        fill="#f3d9a4"
      />
      <rect x="62" y="94" width="18" height="13" rx="3" fill="#ffe27a" />
      <circle cx="152" cy="68" r="27" fill="#fffaf0" />
      <circle cx="152" cy="68" r="19" fill="#4a2a1a" />
      <circle cx="152" cy="138" r="18" fill="#fffaf0" />
      <circle cx="152" cy="138" r="12" fill="#b3203a" />
    </>
  ),
};

export const Dish = ({ id }: { id: DishId }) => (
  <svg viewBox="0 0 200 200" aria-hidden="true">
    {drawings[id]}
  </svg>
);
