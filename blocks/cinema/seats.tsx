"use client";

import { type CSSProperties, type KeyboardEvent, useMemo, useRef, useState } from "react";
import { goTo, useBooth } from "./booth";
import s from "./cinema.module.css";
import {
  clock,
  days,
  endOf,
  type FareId,
  fareOf,
  fares,
  filmById,
  MAX_SEATS,
  PER_ROW,
  pounds,
  ROWS,
  showings,
  takenSeats,
} from "./data";
import { Round } from "./round";

export function Seats() {
  const { showing, pickShowing, seats, toggleSeat, setFare } = useBooth();
  const now = showings.find((x) => x.id === showing) ?? showings[0];
  const film = filmById(now.film);
  const taken = useMemo(() => takenSeats(showing), [showing]);
  const [at, setAt] = useState("C4");
  const hall = useRef<HTMLDivElement>(null);
  const chosen = Object.keys(seats).sort();
  const full = chosen.length >= MAX_SEATS;
  const sum = chosen.reduce((n, c) => n + fareOf(seats[c]).price, 0);

  const walk = (e: KeyboardEvent) => {
    const step = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[
      e.key
    ];
    if (!step) return;
    e.preventDefault();
    const r = Math.max(0, Math.min(ROWS.length - 1, ROWS.indexOf(at[0]) + step[0]));
    const n = Math.max(1, Math.min(PER_ROW, Number(at.slice(1)) + step[1]));
    const to = `${ROWS[r]}${n}`;
    setAt(to);
    hall.current?.querySelector<HTMLElement>(`[data-seat="${to}"]`)?.focus();
  };

  return (
    <section className={s.seats} id="seats" tabIndex={-1} aria-labelledby="seats-title">
      <div className={s.hall}>
        <Round film={now.film} className={s.far} />
        <div className={s.throw} aria-hidden="true" />
        {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be a curved seat plan */}
        <div
          className={s.rows}
          ref={hall}
          role="group"
          aria-label="Forty-eight seats, row A is nearest the screen. Move with the arrow keys"
          onKeyDown={walk}
        >
          {ROWS.map((row, r) => (
            <div className={s.row} key={row} style={{ "--r": r } as CSSProperties}>
              <span className={s.rowName} aria-hidden="true">
                {row}
              </span>
              {Array.from({ length: PER_ROW }, (_, k) => {
                const id = `${row}${k + 1}`;
                const gone = taken.has(id);
                const mine = id in seats;
                const c = k - (PER_ROW - 1) / 2;
                return (
                  <button
                    key={id}
                    type="button"
                    data-seat={id}
                    data-taken={gone || undefined}
                    className={s.seat}
                    tabIndex={id === at ? 0 : -1}
                    aria-pressed={gone ? undefined : mine}
                    aria-disabled={gone || (full && !mine) || undefined}
                    aria-label={`Seat ${id}${gone ? ", taken" : ""}`}
                    style={
                      {
                        "--bend": Math.round(c * c * 100) / 100,
                        "--turn": c,
                      } as CSSProperties
                    }
                    onFocus={() => setAt(id)}
                    onClick={() => {
                      if (!gone) toggleSeat(id);
                    }}
                  >
                    <span>{k + 1}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className={s.order}>
        <h2 id="seats-title">Row C is the good one</h2>
        <label className={s.pick}>
          <span className={s.hidden}>Showing of {film.title}</span>
          <b>{film.title}</b>
          <select value={showing} onChange={(e) => pickShowing(e.target.value)}>
            {showings
              .filter((x) => x.film === now.film)
              .map((x) => (
                <option key={x.id} value={x.id}>
                  {days[x.day].name} {days[x.day].date}, {clock(x.start)} to {clock(endOf(x))}
                </option>
              ))}
          </select>
        </label>

        <ul className={s.chosen} aria-live="polite">
          {chosen.length === 0 && (
            <li className={s.none}>
              Forty-eight seats, all of them near enough. Tap up to six and they show up here.
            </li>
          )}
          {chosen.map((c) => (
            <li key={c}>
              <b>{c}</b>
              <label>
                <span className={s.hidden}>Ticket for seat {c}</span>
                <select value={seats[c]} onChange={(e) => setFare(c, e.target.value as FareId)}>
                  {fares.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </label>
              <span>{pounds(fareOf(seats[c]).price)}</span>
            </li>
          ))}
        </ul>
        <div className={s.sum}>
          <span>
            {chosen.length === 0
              ? "From £7.00 a seat"
              : `${chosen.length} ${chosen.length === 1 ? "ticket" : "tickets"}`}
          </span>
          {chosen.length > 0 && <b>{pounds(sum)}</b>}
        </div>
        <button
          type="button"
          className={s.primary}
          disabled={!chosen.length}
          onClick={() => goTo("bar")}
        >
          Take these to the bar
        </button>
      </div>
    </section>
  );
}
