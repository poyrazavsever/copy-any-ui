"use client";

import { useState } from "react";
import s from "./record-store.module.css";

const gigs = [
  { date: "14 Jan", band: "Hollow Coast", what: "Two guitars, sitting down", left: 11 },
  { date: "28 Jan", band: "Leila Farrokhzad", what: "Piano, new songs", left: 6 },
  { date: "11 Feb", band: "Motor Choir", what: "One song, forty minutes", left: 0 },
  { date: "25 Feb", band: "Bring a single", what: "You bring a 7 inch, we play it", left: 28 },
];

export function Gigs() {
  const [mine, setMine] = useState<string[]>([]);
  const toggle = (date: string) =>
    setMine((list) => (list.includes(date) ? list.filter((x) => x !== date) : [...list, date]));

  return (
    <section className={s.gigs} id="gigs" aria-labelledby="rs-gigs">
      <div className={s.gigsHead}>
        <h2 id="rs-gigs">Thursdays after closing</h2>
        <p>We push the crates to the wall and forty people fit. Doors 19:00, £6 at the door.</p>
      </div>
      <ul>
        {gigs.map((g) => {
          const saved = mine.includes(g.date);
          const left = g.left - (saved ? 1 : 0);
          return (
            <li key={g.date}>
              <span className={s.mono}>{g.date}</span>
              <h3>{g.band}</h3>
              <p>
                {g.what}
                <br />
                {g.left === 0 ? "Full" : `${left} places left`}
              </p>
              {g.left > 0 && (
                <button
                  type="button"
                  aria-pressed={saved}
                  aria-label={`Save me a place, ${g.band}, ${g.date}`}
                  onClick={() => toggle(g.date)}
                >
                  {saved ? "Place saved" : "Save me a place"}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
