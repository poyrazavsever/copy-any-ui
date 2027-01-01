import { useId, useState } from "react";
import s from "./dash-ask.module.css";
import { PIECES, type PieceId } from "./data";
import { KeepButton } from "./pieces";

const MIN = 60;
const MAX = 200;
/** The drawn wall, in centimetres. */
const WALL = 270;
const FLOOR = 112;

const ids = Object.keys(PIECES) as PieceId[];

/** One chair in the gap you measured, drawn to scale. */
export function Fit({ first }: { first: PieceId }) {
  const field = useId();
  const [id, setId] = useState(first);
  const [space, setSpace] = useState(130);
  const piece = PIECES[id];
  const left = space - piece.width;
  const side = left / 2;
  const from = (WALL - space) / 2;
  const others = ids.filter((o) => PIECES[o].width <= space - 10).slice(0, 3);

  return (
    <div className={`${s.rise} ${s.fit}`}>
      <svg
        aria-label={`${piece.name}, ${piece.width} cm wide, in a gap of ${space} cm`}
        role="img"
        viewBox={`0 0 ${WALL} 130`}
      >
        <rect className={s.gap} height={FLOOR} width={WALL} />
        <rect className={s.wall} height={FLOOR} width={from} />
        <rect className={s.wall} height={FLOOR} width={from} x={WALL - from} />
        <rect className={s.floor} height="18" width={WALL} y={FLOOR} />
        <image
          height={piece.height}
          href={piece.picture}
          preserveAspectRatio="xMidYMax meet"
          width={piece.width}
          x={(WALL - piece.width) / 2}
          y={FLOOR - piece.height + 3}
        />
        <path
          className={s.tape}
          d={`M${from} 16H${WALL - from}M${from} 12v8M${WALL - from} 12v8`}
        />
      </svg>
      <div className={s.fitSide}>
        <div className={s.own}>
          <label htmlFor={field}>Your gap</label>
          <output htmlFor={field}>{space} cm</output>
          <input
            id={field}
            max={MAX}
            min={MIN}
            onChange={(e) => setSpace(Number(e.target.value))}
            type="range"
            value={space}
          />
        </div>
        <p className={s.verdict} data-no={left < 0 || undefined} role="status">
          {left < 0
            ? `${piece.name} is ${-left} cm too wide.`
            : left < 10
              ? `${piece.name} goes in with ${left ? `only ${left} cm` : "nothing"} to spare. Check the skirting board.`
              : `${piece.name} fits, with ${side} cm free on each side.`}
        </p>
        {left < 0 ? (
          <div className={s.others}>
            {others.length ? "These would fit:" : "No chair of ours is narrow enough."}
            {others.map((o) => (
              <button key={o} onClick={() => setId(o)} type="button">
                {PIECES[o].name}, {PIECES[o].width} cm
              </button>
            ))}
          </div>
        ) : (
          <KeepButton id={id} />
        )}
      </div>
    </div>
  );
}
