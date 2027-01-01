import type { CSSProperties } from "react";
import { PARTS, ROWS, SEATS, type Seat } from "./event";
import s from "./event-page.module.css";
import type { BookingState } from "./use-booking";

/** Plate, glass, cutlery and a name. Yours lays itself, one thing after the other. */
function Place({ name, mine }: { name: string; mine?: boolean }) {
  return (
    <span className={s.place} data-mine={mine || undefined}>
      <span className={s.cutlery} />
      <span className={s.plate}>{name === "You" ? "" : name.slice(0, 2)}</span>
      <span className={s.glass} />
      <span className={s.who}>{name}</span>
    </span>
  );
}

function Chair({ seat, b }: { seat: Seat; b: BookingState }) {
  const order = b.seats.indexOf(seat.number);
  const mine = order >= 0;
  const style = { "--at": (seat.row % ROWS) + 1, "--order": order } as CSSProperties;
  if (seat.name) {
    return (
      <li className={s.seat} data-side={seat.side} style={style}>
        <span className={s.srOnly}>Seat {seat.number}, </span>
        <i className={s.chair} />
        <Place name={seat.name} />
      </li>
    );
  }
  return (
    <li className={s.seat} data-side={seat.side} data-free={!mine || undefined} style={style}>
      <button
        type="button"
        id={`seat-${seat.number}`}
        disabled={b.booked}
        aria-pressed={mine}
        aria-label={`Seat ${seat.number}, ${mine ? "yours" : "free"}`}
        onClick={() => b.toggle(seat.number)}
      >
        <i className={s.chair} />
        {mine ? (
          <Place key={seat.number} name={b.nameAt(seat.number)} mine />
        ) : (
          <span className={s.empty}>{seat.number}</span>
        )}
      </button>
    </li>
  );
}

export function Table({ b }: { b: BookingState }) {
  return (
    <div id="table" className={s.table}>
      {PARTS.map((part, i) => (
        <section key={part.time} className={s.part} data-turn={i % 2 ? "right" : "left"}>
          <div className={s.words}>
            <p className={s.time}>{part.time}</p>
            <h2>{part.name}</h2>
            <p>{part.text}</p>
          </div>
          <ul className={s.cloth} aria-label={`Seats near ${part.name.toLowerCase()}`}>
            {SEATS.filter((v) => Math.floor(v.row / ROWS) === i).map((v) => (
              <Chair key={v.number} seat={v} b={b} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
