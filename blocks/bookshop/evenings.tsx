"use client";

import { type FormEvent, useState } from "react";
import { byId } from "./books";
import s from "./bookshop.module.css";
import { Cover } from "./covers";

const SEAT = 6;
const MOST = 4;
const CHAIRS = Array.from({ length: 24 }, (_, i) => i + 1);

/** Thursdays in March 2027. The numbers are chairs that are already taken. */
const EVENINGS = [
  {
    date: "4 March",
    book: "soup",
    who: "Petra Lunt",
    line: "She cooks. You do not have to eat it.",
    taken: [1, 2, 3, 4, 7, 8, 9, 10, 11, 14, 15, 16, 20, 21, 22],
  },
  {
    date: "11 March",
    book: "bells",
    who: "Ines Carrow",
    line: "With one real bell, borrowed. It goes back on Friday.",
    taken: [2, 3, 4, 5, 9, 10, 15, 16, 17],
  },
  {
    date: "18 March",
    book: "blue-hour",
    who: "Sunniva Rooke",
    line: "Forty poems with the lights low and no questions after.",
    taken: [3, 4, 9, 10, 11, 24],
  },
  {
    date: "25 March",
    book: "storm",
    who: "Gil Ferreday",
    line: "He brings the rope. You may hold one end.",
    taken: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22],
  },
];

export function Evenings() {
  const [at, setAt] = useState(1);
  const [chairs, setChairs] = useState<number[]>([]);
  const [booked, setBooked] = useState<Record<string, number[]>>({});
  const [done, setDone] = useState("");
  const evening = EVENINGS[at];
  const mine = booked[evening.date] ?? [];
  const isTaken = (n: number) => evening.taken.includes(n);
  const free = (e: (typeof EVENINGS)[number]) =>
    CHAIRS.length - e.taken.length - (booked[e.date]?.length ?? 0);

  const toggle = (n: number) => {
    setDone("");
    setChairs((all) =>
      all.includes(n) ? all.filter((c) => c !== n) : all.length < MOST ? [...all, n] : all,
    );
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name")).trim().split(" ")[0];
    setBooked({ ...booked, [evening.date]: [...mine, ...chairs] });
    setDone(
      `See you on ${evening.date}, ${name}. ${chairs.length === 1 ? "Your chair has" : "Your chairs have"} a ribbon on.`,
    );
    setChairs([]);
    e.currentTarget.reset();
  };

  return (
    <section className={s.evenings} id="evenings" aria-labelledby="evenings-title">
      <h2 id="evenings-title">On Thursdays we read aloud</h2>
      <fieldset className={s.dates}>
        <legend className={s.hidden}>Pick an evening</legend>
        {EVENINGS.map((e, i) => (
          <label key={e.date}>
            <input
              type="radio"
              name="evening"
              checked={i === at}
              onChange={() => {
                setAt(i);
                setChairs([]);
                setDone("");
              }}
            />
            <span className={s.date}>{e.date}</span>
            <span className={s.who}>{e.who}</span>
            <span className={s.free}>{free(e) ? `${free(e)} free` : "Full"}</span>
          </label>
        ))}
      </fieldset>
      <div className={s.room}>
        <div className={s.reading}>
          <span className={s.readingCover}>
            <Cover book={byId(evening.book)} />
          </span>
          <p>{evening.line}</p>
        </div>
        <fieldset className={s.chairs}>
          <legend className={s.hidden}>Chairs, the first row is nearest to the reader</legend>
          {CHAIRS.map((n) => {
            const own = mine.includes(n);
            return (
              <button
                key={n}
                type="button"
                data-column={(n - 1) % 6}
                disabled={isTaken(n) || own}
                data-own={own}
                aria-pressed={chairs.includes(n)}
                aria-label={`Row ${Math.ceil(n / 6)}, chair ${((n - 1) % 6) + 1}${own ? ", yours" : isTaken(n) ? ", taken" : ""}`}
                onClick={() => toggle(n)}
              >
                <span />
              </button>
            );
          })}
        </fieldset>
      </div>
      <form className={s.seatForm} onSubmit={submit}>
        <p className={s.sum}>
          <b>£{chairs.length * SEAT}</b>
          <span>
            {chairs.length
              ? `${chairs.length} ${chairs.length === 1 ? "chair" : "chairs"}, ${evening.date}, 19:00`
              : `£${SEAT} a chair, and it comes off the book. Tap up to ${MOST}.`}
          </span>
        </p>
        <label>
          Name
          <input name="name" required autoComplete="name" />
        </label>
        <label>
          Email
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <button type="submit" className={s.button} disabled={!chairs.length}>
          {chairs.length > 1 ? "Keep my chairs" : "Keep my chair"}
        </button>
        <p role="status" className={s.status}>
          {done}
        </p>
      </form>
    </section>
  );
}
