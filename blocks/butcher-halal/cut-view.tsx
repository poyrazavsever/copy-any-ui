import type { CSSProperties } from "react";
import s from "./butcher-halal.module.css";
import { CUTS, type Cut, type Piece } from "./cuts";
import { type DishId, dishOf } from "./data";

function PieceShape({ piece, cut }: { piece: Piece; cut: Cut }) {
  return (
    <>
      <path className={s.side} d={piece.body} transform={`translate(0 ${cut.depth})`} />
      <path className={s.fat} d={piece.body} />
      <path className={s.meat} d={piece.meat} />
      {piece.marks.map((mark) => (
        <path key={mark.key} className={s[mark.ink]} d={mark.d} />
      ))}
    </>
  );
}

/** The whole cut with its knife lines. `apart` slides the pieces away from each other. */
export function CutView({ dish, apart, fresh }: { dish: DishId; apart: boolean; fresh: boolean }) {
  const cut = CUTS[dish];
  const { cut: name, size } = dishOf(dish);
  return (
    <svg
      className={s.cut}
      viewBox={cut.view.join(" ")}
      data-tone={cut.tone}
      data-apart={apart}
      data-fresh={fresh}
      role="img"
      aria-label={`${name}, divided along dotted lines: ${size}`}
    >
      {cut.pieces.map((piece) => (
        <g
          key={piece.key}
          className={s.piece}
          style={
            {
              "--dx": `${piece.dx}px`,
              "--dy": `${piece.dy}px`,
              "--wait": `${Math.round((1 - piece.far) * 160)}ms`,
            } as CSSProperties
          }
        >
          <PieceShape piece={piece} cut={cut} />
        </g>
      ))}
      <g className={s.linesDown} strokeWidth={cut.view[2] / 190}>
        {cut.down.map(({ key, shift, ...line }) => (
          <line
            key={key}
            {...line}
            className={s.knife}
            strokeDasharray={`0 ${cut.view[2] / 72}`}
            style={{ "--dx": `${shift}px`, "--dy": "0px" } as CSSProperties}
          />
        ))}
      </g>
      <g className={s.linesAcross} strokeWidth={cut.view[2] / 190}>
        {cut.across.map(({ key, shift, ...line }) => (
          <line
            key={key}
            {...line}
            className={s.knife}
            strokeDasharray={`0 ${cut.view[2] / 72}`}
            style={{ "--dx": "0px", "--dy": `${shift}px` } as CSSProperties}
          />
        ))}
      </g>
    </svg>
  );
}

/** One piece in real centimetres: --cm on the root says how many pixels a centimetre has. */
export function LifeSize({ dish }: { dish: DishId }) {
  const cut = CUTS[dish];
  const { cm } = dishOf(dish);
  const first = cut.sample[0];
  const last = cut.sample[cut.sample.length - 1];
  const spread = (cut.sample.length - 1) * cut.gap;
  const x = first.box[0] - 0.1;
  const y = first.box[1] - 0.1;
  const w = last.box[2] - first.box[0] + spread + 0.2;
  const h = first.box[3] - first.box[1] + 0.2;
  const size = (value: number) => `calc(var(--cm) * ${value.toFixed(2)})`;
  return (
    <div className={s.life}>
      <svg
        viewBox={`${x} ${y} ${w} ${h}`}
        style={{ width: size(w), height: size(h) }}
        data-tone={cut.tone}
        aria-hidden="true"
      >
        {cut.sample.map((piece, i) => (
          <g key={piece.key} transform={`translate(${i * cut.gap} 0)`}>
            <PieceShape piece={piece} cut={cut} />
          </g>
        ))}
      </svg>
      <span className={s.ruler} style={{ width: size(cm) }} aria-hidden="true" />
    </div>
  );
}
