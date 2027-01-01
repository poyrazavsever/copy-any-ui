import { useState } from "react";
import s from "./dash-ask.module.css";
import { PIECES, type PieceId, pounds } from "./data";
import { KeepButton } from "./pieces";

const SIZES = [90, 110, 120, 140, 160];
const EDGE = 60;

/** Chairs that sit well round a table of this width in centimetres. */
export const chairsRound = (size: number) => Math.floor((Math.PI * size) / EDGE);

/** The table from above with as many chairs as it takes. */
export function RoundTable({ chair }: { chair: PieceId }) {
  const [size, setSize] = useState(120);
  const count = chairsRound(size);
  const piece = PIECES[chair];

  return (
    <div className={s.table}>
      <img
        alt="A round wooden table with a white vase and one green chair"
        className={`${s.rise} ${s.room}`}
        src="/blocks/dash-ask/table.webp"
      />
      <div className={`${s.rise} ${s.above}`}>
        <svg
          aria-label={`${count} chairs round a table of ${size} cm`}
          role="img"
          viewBox="-135 -135 270 270"
        >
          {Array.from({ length: count }, (_, i) => `seat ${i}`).map((key, i) => (
            <g key={key} transform={`rotate(${((360 / count) * i).toFixed(2)})`}>
              <rect className={s.seat} height="42" rx="9" width="46" x="-23" y={-size / 2 - 26} />
              <rect className={s.back} height="8" rx="4" width="46" x="-23" y={-size / 2 - 32} />
            </g>
          ))}
          <circle className={s.top} r={size / 2} />
        </svg>
      </div>
      <div className={`${s.rise} ${s.tableSide}`}>
        <fieldset className={s.sizes}>
          <legend>Table across</legend>
          {SIZES.map((n) => (
            <label key={n}>
              <input
                checked={n === size}
                name="table size"
                onChange={() => setSize(n)}
                type="radio"
              />
              <span>{n}</span>
            </label>
          ))}
        </fieldset>
        <p className={s.verdict} role="status">
          {count} chairs. {count} of {piece.name} cost {pounds(count * piece.price)}.
        </p>
        <KeepButton id={chair} />
      </div>
    </div>
  );
}
