"use client";

import { useState } from "react";
import s from "./tailor-alterations.module.css";

const CELL = 36;
const COLS = 12;

/** Which squares of the weave are missing, row by row: first and last column. */
const HOLE = [
  [4, 7],
  [2, 9],
  [1, 9],
  [0, 10],
  [0, 11],
  [1, 11],
  [2, 10],
  [4, 8],
];
const TOTAL = COLS + HOLE.length;

const CELLS = HOLE.flatMap(([from, to], row) =>
  Array.from({ length: to - from + 1 }, (_, i) => ({ row, col: from + i })),
);

const upright = (x: number, y: number) => (
  <g className={s.warp}>
    <rect x={x + 1.5} y={y - 2} width={CELL - 3} height={CELL + 4} rx="11" />
    <path d={`M${x + 11} ${y + 4}v28m7 3v-34m7 3v28`} />
  </g>
);
const across = (x: number, y: number) => (
  <g className={s.weft}>
    <rect x={x - 2} y={y + 1.5} width={CELL + 4} height={CELL - 3} rx="11" />
    <path d={`M${x + 4} ${y + 11}h28m3 7h-34m3 7h28`} />
  </g>
);

/**
 * A hole in woven cloth, enlarged. The upright threads go back first, then the cross
 * threads run over one and under the next, as in the cloth around them.
 */
export function Mending() {
  const [threads, setThreads] = useState(16);
  const [red, setRed] = useState(true);
  const warps = Math.min(threads, COLS);
  const wefts = Math.max(0, threads - COLS);
  return (
    <section className={s.mending} id="mending" aria-labelledby="mending-title">
      <svg
        viewBox="0 0 1440 648"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={`Enlarged weave with a moth hole, ${threads} of ${TOTAL} threads woven back`}
      >
        <defs>
          <pattern
            id="shortly-weave"
            width={CELL * 2}
            height={CELL * 2}
            patternUnits="userSpaceOnUse"
          >
            <rect className={s.gone} width={CELL * 2} height={CELL * 2} />
            {across(0, 0)}
            {upright(CELL, 0)}
            {upright(0, CELL)}
            {across(CELL, CELL)}
          </pattern>
        </defs>
        <rect x="-1000" y="-1000" width="3440" height="2648" fill="url(#shortly-weave)" />
        <g transform={`translate(${CELL * 18} ${CELL * 5})`} className={red ? s.red2 : undefined}>
          {CELLS.map(({ row, col }) => {
            const x = col * CELL;
            const y = row * CELL;
            const hasWarp = col < warps;
            const hasWeft = row < wefts;
            // The hole starts on an odd row of the weave, so over and under swap here.
            const warpOnTop = (row + col) % 2 === 0;
            return (
              <g key={`${row}-${col}`}>
                <rect className={s.gone} x={x} y={y} width={CELL + 0.5} height={CELL + 0.5} />
                {hasWarp && (warpOnTop || !hasWeft) && upright(x, y)}
                {hasWeft && (!warpOnTop || !hasWarp) && across(x, y)}
              </g>
            );
          })}
        </g>
      </svg>
      <div className={s.mendText}>
        <h2 id="mending-title">Woven back, thread by thread</h2>
        <p>
          We take spare threads from inside a hem and weave them across the hole by hand. It works
          best on wool with a visible weave. On silk, stretch or prints we suggest a patch.
        </p>
        <label className={s.weaver}>
          <span>
            {threads} of {TOTAL} threads
          </span>
          <input
            type="range"
            min={0}
            max={TOTAL}
            value={threads}
            onChange={(event) => setThreads(Number(event.target.value))}
          />
        </label>
        <label className={s.check}>
          <input type="checkbox" checked={red} onChange={(event) => setRed(event.target.checked)} />
          Show our threads in red
        </label>
        <dl>
          <div>
            <dt>Hole up to 5 mm</dt>
            <dd>£28</dd>
          </div>
          <div>
            <dt>Up to 1 cm</dt>
            <dd>£38</dd>
          </div>
          <div>
            <dt>Up to 2 cm</dt>
            <dd>£55</dd>
          </div>
        </dl>
        <p>Ready in eight working days.</p>
      </div>
    </section>
  );
}
