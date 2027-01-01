import { Heart } from "lucide-react";
import type { CSSProperties } from "react";
import { colourFor, kindName, misses, pounds, type Seat, type Wish } from "./seats";
import s from "./shop-filters.module.css";

export function Tile({
  seat,
  wish,
  wide,
  saved,
  compared,
  full,
  onLook,
  onSave,
  onCompare,
}: {
  seat: Seat;
  wish: Wish;
  wide: boolean;
  saved: boolean;
  compared: boolean;
  full: boolean;
  onLook: () => void;
  onSave: () => void;
  onCompare: () => void;
}) {
  const colour = seat.colours[colourFor(seat, wish)];
  const missing = misses(seat, wish);
  const name = `${seat.name} ${kindName[seat.kind]}`;
  return (
    <li className={s.tile} data-id={seat.id} data-wide={wide}>
      <div className={s.picture}>
        <i className={s.ground} data-ground="" />
        <span className={s.seat} data-seat="" style={{ "--tall": seat.h } as CSSProperties}>
          {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
          <img
            src={colour.photo}
            width={seat.ratio[0]}
            height={seat.ratio[1]}
            alt={`${name} in ${colour.name}`}
          />
        </span>
        <button className={s.look} type="button" onClick={onLook}>
          <span aria-hidden="true">Look closer</span>
          <span className={s.hidden}>Look closer at {name}</span>
        </button>
        <button
          className={s.save}
          type="button"
          aria-pressed={saved}
          aria-label={`Save ${name}`}
          onClick={onSave}
        >
          <Heart aria-hidden="true" />
        </button>
      </div>
      <div className={s.about}>
        <h2>{name}</h2>
        <p className={s.price}>{pounds(seat.price)}</p>
        <p className={s.note} data-missing={missing.length > 0}>
          {missing.length
            ? missing.map((m) => m.text).join(", ")
            : `${seat.w} cm wide, ${colour.name}`}
        </p>
        <label className={s.compare}>
          <input
            type="checkbox"
            checked={compared}
            disabled={full && !compared}
            onChange={onCompare}
          />
          Compare<span className={s.hidden}> {name}</span>
        </label>
      </div>
    </li>
  );
}
