"use client";

import { useState } from "react";
import s from "./cheese-shop.module.css";
import { cheeseOf } from "./cheeses";
import { Wedge } from "./solid";

const SEAT = 24;

const evenings = [
  {
    id: "jan14",
    day: "14 January",
    name: "Mountains in winter",
    text: "Four hard cheeses, one of them melted, with Benedikt.",
    taken: [1, 2, 3, 6, 7, 8, 9, 12],
  },
  {
    id: "jan28",
    day: "28 January",
    name: "Only goats",
    text: "From ten days old to seven months, with Yusra.",
    taken: [3, 4, 9, 10, 11],
  },
  {
    id: "feb11",
    day: "11 February",
    name: "The loud ones",
    text: "Washed rinds and open windows, with Benedikt.",
    taken: [1, 7],
  },
  {
    id: "feb25",
    day: "25 February",
    name: "Blue, and something sweet",
    text: "Four blues, honey, pears and dark grape juice, with Yusra.",
    taken: [5, 6, 11, 12],
  },
];

const seats = Array.from({ length: 12 }, (_, i) => i + 1);
const onTable = ["milkwell", "long-alder", "saffron-ditch", "low-tide"];

export function Evenings() {
  const [open, setOpen] = useState("jan28");
  const [mine, setMine] = useState<number[]>([]);
  const [booked, setBooked] = useState<Record<string, number[]>>({});
  const evening = evenings.find((e) => e.id === open) ?? evenings[0];
  const done = booked[open] ?? [];
  const left = (e: (typeof evenings)[number]) => 12 - e.taken.length - (booked[e.id]?.length ?? 0);

  const seat = (n: number) => {
    const gone = evening.taken.includes(n);
    const ours = done.includes(n);
    return (
      <button
        key={n}
        type="button"
        className={s.seat}
        disabled={gone || ours}
        data-ours={ours}
        aria-pressed={mine.includes(n)}
        aria-label={`Seat ${n}${gone ? ", taken" : ours ? ", yours" : ""}`}
        onClick={() =>
          setMine((all) => (all.includes(n) ? all.filter((x) => x !== n) : [...all, n]))
        }
      >
        {gone ? "" : n}
      </button>
    );
  };

  return (
    <section className={s.evenings} id="evenings" aria-labelledby="cs-evenings">
      <h2 id="cs-evenings">Thursday nights, one long table</h2>
      <p className={s.lead}>
        Seven o'clock, after we close. Four cheeses, bread, and a drink with each, with or without
        alcohol. £{SEAT} a seat.
      </p>
      <fieldset className={s.nights}>
        <legend className={s.hidden}>Evening</legend>
        {evenings.map((e) => (
          <label key={e.id}>
            <input
              type="radio"
              name="cs-evening"
              checked={open === e.id}
              onChange={() => {
                setOpen(e.id);
                setMine([]);
              }}
            />
            <span className={s.night}>
              <span>{e.day}</span>
              <b>{e.name}</b>
              <span>{e.text}</span>
              <span>{left(e)} seats left</span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className={s.room}>
        <fieldset className={s.side} aria-label="Window side">
          {seats.slice(0, 6).map(seat)}
        </fieldset>
        <div className={s.table} aria-hidden="true">
          {onTable.map((id) => (
            <Wedge key={id} look={cheeseOf(id).look} angle={40} />
          ))}
        </div>
        <fieldset className={s.side} aria-label="Counter side">
          {seats.slice(6).map(seat)}
        </fieldset>
        <form
          className={s.book}
          onSubmit={(e) => {
            e.preventDefault();
            setBooked((all) => ({ ...all, [open]: [...done, ...mine] }));
            setMine([]);
          }}
        >
          <p role="status">
            {mine.length ? (
              <>
                {mine.length === 1 ? "Seat" : "Seats"} {[...mine].sort((a, b) => a - b).join(", ")}{" "}
                on {evening.day}, <b>£{mine.length * SEAT}</b>
              </>
            ) : done.length ? (
              <>
                Booked. See you on {evening.day}, {done.length === 1 ? "seat" : "seats"}{" "}
                {[...done].sort((a, b) => a - b).join(", ")}.
              </>
            ) : (
              "Pick your seats. Filled ones are taken."
            )}
          </p>
          {mine.length > 0 && (
            <>
              <label>
                Email for the tickets
                <input name="email" type="email" autoComplete="email" required />
              </label>
              <button type="submit" className={s.button}>
                Book {mine.length === 1 ? "one seat" : `${mine.length} seats`}
              </button>
            </>
          )}
        </form>
      </div>
    </section>
  );
}
