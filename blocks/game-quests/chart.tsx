import type { ReactNode } from "react";
import s from "./game-quests.module.css";
import type { Quest } from "./quests";

/* The map. Everything starts in pencil; a sealed quest inks its trail, its drawing and its name. */

type Place = {
  name: string;
  at: [number, number];
  /** Offset of the name, and which side it hangs on. */
  label: [number, number, "start" | "middle" | "end"];
  trail: string;
  wash: [number, number, number, number, string];
  art: ReactNode;
};

export const places: Record<string, Place> = {
  house: {
    name: "Ash House",
    at: [104, 372],
    label: [0, 38, "middle"],
    trail: "M200 312C176 318 160 352 122 366",
    wash: [104, 376, 74, 52, "var(--gq-wash-ochre)"],
    art: <path d="M-17 2L0-15 17 2M-12-2v18h24V-2M-3 16V6h7v10M7-9v-8h5v12" />,
  },
  ferry: {
    name: "Alder's ferry",
    at: [264, 414],
    label: [-28, 10, "end"],
    trail: "M200 312C214 346 240 360 260 388",
    wash: [252, 420, 86, 50, "var(--gq-wash-blue)"],
    art: (
      <path d="M-20 6h40c-3 8-8 11-14 11H-6c-6 0-11-3-14-11zM0 6v-26M0-20l15 21H0M-24 22q6-4 12 0t12 0 12 0 12 0" />
    ),
  },
  tower: {
    name: "North tower",
    at: [238, 118],
    label: [0, 37, "middle"],
    trail: "M200 312C186 262 226 220 236 166",
    wash: [236, 120, 78, 66, "var(--gq-wash-grey)"],
    art: (
      <path d="M-9 18l2-30H7l2 30zM-11-12v-8h5v4h4v-4h4v4h4v-4h5v8zM-3 18v-9h6v9M0-30v-7M-10-28l-5-4M10-28l5-4" />
    ),
  },
  well: {
    name: "Low well",
    at: [102, 236],
    label: [0, 36, "middle"],
    trail: "M200 312C178 288 150 262 122 246",
    wash: [100, 236, 66, 54, "var(--gq-wash-green)"],
    art: (
      <path d="M-13 16V4h26v12zM-13 4a13 4 0 0 1 26 0M-11 1v-15M11 1v-15M-17-12L0-22l17 10zM0-20v18M-13 10h26" />
    ),
  },
  marsh: {
    name: "Sedge marsh",
    at: [320, 288],
    label: [0, 36, "middle"],
    trail: "M200 312C240 300 264 318 300 294",
    wash: [332, 286, 58, 58, "var(--gq-wash-green)"],
    art: (
      <path d="M-16 16q8-4 16 0t16 0M-10 12c0-10-2-16-5-22M-8 12c1-12 2-18 1-26M0 12c0-12 1-20 4-28M2 12c1-10 5-16 9-20M10 12c1-6 3-9 6-12M-7-14v-7M4-16v-7" />
    ),
  },
  pass: {
    name: "Birch pass",
    at: [160, 176],
    label: [0, 32, "middle"],
    trail: "M200 312C190 270 172 240 162 216",
    wash: [160, 178, 54, 44, "var(--gq-wash-ochre)"],
    art: <path d="M-9-9L9 9M9-9L-9 9" />,
  },
  quarry: {
    name: "Old quarry",
    at: [330, 196],
    label: [0, 34, "middle"],
    trail: "M200 312C240 270 270 230 312 204",
    wash: [330, 196, 56, 44, "var(--gq-wash-grey)"],
    art: <path d="M-9-9L9 9M9-9L-9 9" />,
  },
};

const coast =
  "M196 44c34-14 62-2 84 12 26 16 46 30 62 62 12 24 34 34 38 62 5 30-12 44-6 72 8 34 14 56-8 84-18 24-16 44-42 66-24 22-32 44-62 56-28 10-46 38-82 34-30-4-34-26-62-34-34-10-60-22-70-54-8-26 8-40-2-66-12-32-28-46-18-80 8-28 32-34 42-60 12-30 10-54 36-78 26-26 58-62 90-76z";
const river = "M262 160c-18 30 12 48 4 80s28 46 20 80 8 60-4 92";
const hills =
  "M150 126l18-30 20 32M172 132l22-42 24 40M282 150l16-26 18 28M300 156l20-32 20 34M176 104l5 14M197 98l6 18M301 132l4 12M322 132l5 14";
const trees = [
  [74, 296],
  [92, 306],
  [62, 312],
  [150, 392],
  [216, 242],
  [228, 250],
  [344, 344],
  [328, 354],
  [350, 362],
];

export function Chart({
  quests,
  sealed,
  here,
  pick,
}: {
  quests: Quest[];
  sealed: string[];
  here?: string;
  pick: (id: string) => void;
}) {
  const now = here ? places[here] : undefined;
  return (
    <>
      <svg className={s.chart} viewBox="0 0 420 540" aria-hidden="true">
        <clipPath id="gq-land">
          <path d={coast} />
        </clipPath>
        <filter id="gq-bleed" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <g className={s.sea}>
          <path d={coast} strokeWidth="26" opacity="0.1" />
          <path d={coast} strokeWidth="13" opacity="0.13" />
        </g>
        <path d={coast} className={s.land} />
        <g clipPath="url(#gq-land)">
          {quests.map((q) => {
            const [x, y, rx, ry, fill] = places[q.place].wash;
            return (
              <ellipse
                key={q.id}
                className={s.wash}
                data-on={sealed.includes(q.id) || undefined}
                cx={x}
                cy={y}
                rx={rx}
                ry={ry}
                fill={fill}
                filter="url(#gq-bleed)"
              />
            );
          })}
        </g>
        <g className={s.lines}>
          <path d={coast} strokeWidth="2.2" />
          <path d={river} strokeWidth="1.5" opacity="0.6" />
          <path d={hills} strokeWidth="1.7" opacity="0.75" />
          {trees.map(([x, y]) => (
            <path
              key={`${x} ${y}`}
              d={`M${x} ${y}v7M${x} ${y - 12}l5 12h-10z`}
              strokeWidth="1.4"
              opacity="0.65"
            />
          ))}
          <path d="M190 318l11-18 11 18zM201 300v18" strokeWidth="2" />
          <g transform="translate(372 474)" strokeWidth="1.5">
            <circle r="21" />
            <path d="M0-29L5 0 0 29-5 0zM-29 0L0-5 29 0 0 5z" />
          </g>
        </g>
        {quests.map((q) => {
          const p = places[q.place];
          const [dx, dy, anchor] = p.label;
          return (
            <g key={q.id} className={s.place} data-on={sealed.includes(q.id) || undefined}>
              <path d={p.trail} className={s.dots} />
              <path d={p.trail} className={s.trail} pathLength={1} />
              <g transform={`translate(${p.at[0]} ${p.at[1]})`}>
                <g className={s.spot}>{p.art}</g>
                <text x={dx} y={dy} textAnchor={anchor}>
                  {p.name}
                </text>
              </g>
            </g>
          );
        })}
        {now && (
          <g className={s.flag} style={{ transform: `translate(${now.at[0]}px, ${now.at[1]}px)` }}>
            <path d="M0-24v-34" />
            <path d="M0-58q9-5 14 0t13 0v16q-8 5-13 0t-14 0z" />
          </g>
        )}
      </svg>
      {quests.map((q) => {
        const [x, y] = places[q.place].at;
        return (
          <button
            key={q.id}
            type="button"
            className={s.pin}
            style={{ left: `${(x / 420) * 100}%`, top: `${(y / 540) * 100}%` }}
            aria-label={`${places[q.place].name}: ${q.title}${sealed.includes(q.id) ? ", finished" : ""}`}
            aria-current={here === q.place || undefined}
            onClick={() => pick(q.id)}
          />
        );
      })}
    </>
  );
}
