import type { CSSProperties } from "react";
import s from "./old-and-new.module.css";
import { duration, type Piece, type Spot } from "./week";
import { place } from "./week-rows";

type Props = { pieces: Piece[]; free: Spot[]; won: number; apart: boolean };

/**
 * The won time. Apart, each piece lies where it was lost on paper; together
 * they form one block. The filter blurs the pieces and sharpens the edge
 * again, so neighbours run into each other like drops.
 */
export function Melt({ pieces, free, won, apart }: Props) {
  return (
    <>
      <svg className={s.filter} aria-hidden="true" focusable="false">
        <filter
          id="old-and-new-melt"
          x="-5%"
          y="-5%"
          width="110%"
          height="110%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="6" />
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10.5" />
        </filter>
      </svg>
      <div className={s.melt} aria-hidden="true">
        {pieces.map((piece, index) => {
          const spot = apart ? piece.from : piece.to;
          return (
            <i
              key={piece.id}
              data-joined={(!apart && spot.day < 4) || undefined}
              style={
                {
                  ...place(spot.day, spot.start, spot.length),
                  "--turn": Math.floor(index / 2),
                } as CSSProperties
              }
            />
          );
        })}
      </div>
      <p className={s.free} style={place(4, free[0].start, free[0].length)}>
        <strong>{duration(won).replace(/(h \d+) min$/, "$1")}</strong> <span>free</span>
      </p>
    </>
  );
}
