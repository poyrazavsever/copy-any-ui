"use client";

import { useState } from "react";
import s from "./wine-bar.module.css";
import { pounds } from "./wines";

const SEAT = 2800;
const MOST = 4;
const seats = Array.from({ length: 12 }, (_, i) => i + 1);

const evenings = [
  {
    date: "14 January",
    name: "Up the Douro",
    about:
      "Five dry reds and one white from the terraces above the river, and a small port to end.",
    taken: [1, 2, 3, 7, 8, 11, 12],
  },
  {
    date: "21 January",
    name: "Left on the skins",
    about: "Six amber wines from Georgia, Slovenia and Italy, and why they look the way they do.",
    taken: [4, 5, 9],
  },
  {
    date: "28 January",
    name: "Riesling, dry to sweet",
    about: "One grape in six steps. You may find out that you like sugar after all.",
    taken: [1, 2, 3, 4, 5, 6, 8, 9, 10],
  },
  {
    date: "4 February",
    name: "Nebbiolo, young and old",
    about: "Six bottles from two to fifteen years, with cheese from the same hills.",
    taken: [6, 12],
  },
];

export function Thursdays() {
  const [at, setAt] = useState(0);
  const [mine, setMine] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const evening = evenings[at];
  const free = 12 - evening.taken.length;

  const toggle = (n: number) => {
    setDone(false);
    setMine((old) =>
      old.includes(n) ? old.filter((x) => x !== n) : old.length < MOST ? [...old, n] : old,
    );
  };
  const seat = (n: number) => {
    const gone = evening.taken.includes(n);
    return (
      <button
        key={n}
        type="button"
        aria-pressed={mine.includes(n)}
        aria-label={`Seat ${n}${gone ? ", taken" : ""}`}
        disabled={gone}
        onClick={() => toggle(n)}
      >
        {gone ? "" : n}
      </button>
    );
  };

  return (
    <section className={s.thursdays} id="thursdays" aria-labelledby="wb-thursdays">
      <figure>
        {/* biome-ignore lint/performance/noImgElement: plain local photo */}
        <img
          src="/blocks/wine-bar/douro.jpg"
          alt="Rows of vines above a bend of the river Douro, with hills behind"
          width={640}
          height={440}
          loading="lazy"
        />
        <figcaption>The Douro valley in Portugal, where the first evening goes.</figcaption>
      </figure>
      <div className={s.thursdayHead}>
        <h2 id="wb-thursdays">On Thursdays we taste six, sitting down</h2>
        <p>One long table, twelve chairs, 19:00 to 20:30. Bread and water are on it.</p>
      </div>
      <fieldset className={s.evenings}>
        <legend className={s.hidden}>Choose an evening</legend>
        {evenings.map((e, i) => (
          <label key={e.date}>
            <input
              type="radio"
              className={s.hidden}
              name="wb-evening"
              checked={i === at}
              onChange={() => {
                setAt(i);
                setMine([]);
                setDone(false);
              }}
            />
            <span>
              <small>{e.date}</small>
              {e.name}
            </span>
          </label>
        ))}
      </fieldset>
      <div className={s.seating}>
        <p>{evening.about}</p>
        <fieldset className={s.table}>
          <legend className={s.hidden}>Choose up to four chairs</legend>
          <div>{seats.slice(0, 6).map(seat)}</div>
          <p aria-live="polite">
            {done
              ? `See you on ${evening.date}`
              : mine.length === MOST
                ? "Four chairs is the most in one go"
                : `${free} chairs free`}
          </p>
          <div>{seats.slice(6).map(seat)}</div>
        </fieldset>
        <div className={s.hold}>
          <p>
            <b>{pounds(SEAT * Math.max(1, mine.length))}</b>
            {mine.length > 1
              ? `for ${mine.length} chairs`
              : mine.length
                ? "for one chair"
                : "a chair"}
          </p>
          <button
            type="button"
            className={s.button}
            disabled={mine.length === 0 || done}
            onClick={() => setDone(true)}
          >
            {done ? "Held for you" : mine.length ? "Hold my seats" : "Pick your chairs"}
          </button>
        </div>
      </div>
    </section>
  );
}
