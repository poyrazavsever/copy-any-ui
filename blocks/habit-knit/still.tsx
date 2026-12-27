import { type Day, HABITS, PANEL, STITCHES } from "./data";
import { isDeep, type Pattern } from "./pattern";
import { ROW } from "./wool";

type Cell = (row: number, habit: number) => boolean;

/** Joins stitches of one colour into a single path. */
function runsOf(rows: number, habit: number, wanted: (row: number, column: number) => boolean) {
  let d = "";
  for (let row = 0; row < rows; row++) {
    const y = ((rows - 1 - row) * ROW).toFixed(2);
    let from = -1;
    for (let c = 0; c <= PANEL; c++) {
      const on = c < PANEL && wanted(row, c);
      if (on && from < 0) from = c;
      if (!on && from >= 0) {
        d += `M${habit * PANEL + from} ${y}h${c - from}v.8h${from - c}z`;
        from = -1;
      }
    }
  }
  return d;
}

export function Weave({
  id,
  rows,
  habits,
  kept,
  pattern,
}: {
  id: string;
  rows: number;
  habits: number;
  kept: Cell;
  pattern: Pattern;
}) {
  const wide = habits * PANEL;
  const tall = rows * ROW;
  const panels = HABITS.slice(0, habits);
  return (
    <svg viewBox={`0 0 ${wide} ${tall}`} aria-hidden="true">
      <pattern id={id} width="1" height={ROW} patternUnits="userSpaceOnUse">
        <path
          d="M.04 -.1Q.1 .4.48 .72M.96 -.1Q.9 .4.52 .72"
          fill="none"
          stroke="rgb(45 8 54 / .42)"
          strokeWidth=".13"
        />
        <path
          d="M.22 -.1Q.26 .3.46 .52M.7 -.1Q.68 .24.56 .44"
          fill="none"
          stroke="rgb(255 255 255 / .3)"
          strokeWidth=".09"
        />
      </pattern>
      <rect width={wide} height={tall} fill="var(--wool-plain)" />
      {panels.map((name, h) => (
        <g key={name}>
          <path
            d={runsOf(rows, h, (r, c) => kept(r, h) && !isDeep(pattern, r, c, h))}
            fill={`var(--wool-${h + 1})`}
          />
          <path
            d={runsOf(rows, h, (r, c) => kept(r, h) && isDeep(pattern, r, c, h))}
            fill={`var(--wool-${h + 1}-deep)`}
          />
        </g>
      ))}
      <rect width={wide} height={tall} fill={`url(#${id})`} />
    </svg>
  );
}

/** The scarf before the canvas is there, and without it. */
export function Still({ days, pattern }: { days: readonly Day[]; pattern: Pattern }) {
  return (
    <Weave
      id="knit-still"
      rows={days.length}
      habits={STITCHES / PANEL}
      kept={(row, habit) => days[row].marks[habit]}
      pattern={pattern}
    />
  );
}

const WINDS = [-34, -22, -10, 2, 14, 26, 38];

/** One ball of wool, wound in three directions. */
export function Ball({ habit }: { habit: number }) {
  const id = `wool-ball-${habit}`;
  const turn = (deg: number, key: string, clip?: string) => (
    <g key={key} clipPath={clip}>
      <g transform={`rotate(${deg} 50 50)`}>
        {WINDS.map((x) => (
          <path key={x} d={`M${50 + x} -6Q${50 + x * 1.75} 50 ${50 + x} 106`} />
        ))}
      </g>
    </g>
  );
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <clipPath id={id}>
        <circle cx="50" cy="50" r="48" />
      </clipPath>
      <clipPath id={`${id}-a`}>
        <path d="M-10 -10H78Q50 40 -10 62z" />
      </clipPath>
      <clipPath id={`${id}-b`}>
        <path d="M110 20Q60 50 48 110H110z" />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <circle cx="50" cy="50" r="48" fill={`var(--wool-${habit + 1}-deep)`} />
        <g fill="none" stroke={`var(--wool-${habit + 1})`} strokeWidth="9.4" strokeLinecap="round">
          {turn(18, "under")}
          <g>
            <path
              d="M-10 -10H78Q50 40 -10 62zM110 20Q60 50 48 110H110z"
              fill={`var(--wool-${habit + 1}-deep)`}
              stroke="none"
            />
            {turn(72, "left", `url(#${id}-a)`)}
            {turn(-48, "right", `url(#${id}-b)`)}
          </g>
        </g>
      </g>
    </svg>
  );
}
