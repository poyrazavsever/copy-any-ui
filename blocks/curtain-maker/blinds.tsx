"use client";

import { type ReactNode, useState } from "react";
import s from "./curtain-maker.module.css";
import { Range } from "./range";

const SLATS = Array.from({ length: 15 }, (_, i) => i);
const FOLDS = [0, 1, 2, 3, 4];
const r = (n: number) => Math.round(n * 10) / 10;

function Frame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 200 220" role="img" aria-label={label}>
      <rect x="10" y="10" width="180" height="196" fill="#cfe4f1" />
      <path d="M10 206V150H52L74 128L96 150H190V206Z" fill="#a9a0ae" />
      <path d="M128 150V132H142V150Z" fill="#8d8194" />
      <path d="M100 10V206" stroke="#fff" strokeWidth="6" />
      <rect x="10" y="10" width="180" height="196" fill="none" stroke="#fff" strokeWidth="8" />
      {children}
      <rect x="0" y="206" width="200" height="10" fill="#fff" />
    </svg>
  );
}

function Roller({ down }: { down: number }) {
  const y = r(24 + 172 * down);
  return (
    <Frame label="Roller blind">
      <rect x="14" y="14" width="172" height={y - 14} fill="#f7f2ea" />
      <rect x="14" y={y - 5} width="172" height="5" fill="#34152f" />
      <rect x="8" y="6" width="184" height="16" rx="8" fill="#e3dbd0" />
      <path d="M184 22V120" stroke="#34152f" strokeWidth="1.5" />
    </Frame>
  );
}

function Roman({ down }: { down: number }) {
  // Lowered folds hang flat; raised, they gather under the rail with their lower edges showing.
  const step = 5 + 29 * down;
  const tall = 22 + 16 * down;
  return (
    <Frame label="Roman blind">
      {[...FOLDS].reverse().map((i) => (
        <g key={i} transform={`translate(0 ${r(8 + i * step)})`}>
          <rect x="10" y="0" width="180" height={r(tall)} fill="#6b2c58" />
          <rect x="10" y={r(tall - 4)} width="180" height="4" fill="#4a1a3c" />
        </g>
      ))}
      <rect x="8" y="6" width="184" height="8" fill="#4a1a3c" />
    </Frame>
  );
}

function Venetian({ down }: { down: number }) {
  const gap = 2.6 + 9.6 * down;
  const end = r(20 + 15 * gap);
  return (
    <Frame label="Venetian blind">
      <path d={`M46 14V${end}M154 14V${end}`} stroke="#34152f" strokeWidth="1.5" />
      {SLATS.map((i) => (
        <rect
          key={i}
          x="13"
          y={r(20 + i * gap)}
          width="174"
          height={r(2 + 4.4 * down)}
          fill={i % 2 && down < 0.2 ? "#a9793f" : "#c39152"}
        />
      ))}
      <rect x="13" y={end} width="174" height="7" fill="#8d6231" />
      <rect x="8" y="6" width="184" height="12" fill="#8d6231" />
    </Frame>
  );
}

const ROWS = [
  ["Light", "All or nothing", "Soft, warm edge", "Tilt it as you like"],
  ["Good in", "Kitchen, bathroom", "Bedroom, sitting room", "Study, street side"],
  ["Rolled up it takes", "6 cm", "24 cm", "15 cm"],
  ["Widest we make", "240 cm", "180 cm", "210 cm"],
  ["Cleaning", "Damp cloth", "Soft vacuum brush", "Dry duster"],
  ["120 × 140 cm", "£64", "£148", "£96"],
];

export function Blinds() {
  const [down, setDown] = useState(0.55);
  return (
    <section className={s.blinds} id="blinds" aria-labelledby="cm-blinds">
      <div className={s.blindsHead}>
        <h2 id="cm-blinds">Or a blind, if the sill is busy</h2>
        <Range
          label="Lower all three"
          text={`${Math.round(down * 100)}%`}
          min={0}
          max={1}
          step={0.01}
          value={down}
          onChange={setDown}
        />
      </div>
      <table>
        <thead>
          <tr>
            <td />
            <th scope="col">
              <Roller down={down} />
              Roller
            </th>
            <th scope="col">
              <Roman down={down} />
              Roman
            </th>
            <th scope="col">
              <Venetian down={down} />
              Venetian
            </th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([name, ...cells]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              {cells.map((cell) => (
                <td key={cell}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Every blind is fitted without loose cords. The roller chain is held tight to the wall, out
        of reach of small children.
      </p>
    </section>
  );
}
