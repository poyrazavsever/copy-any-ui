"use client";

import { useRef, useState } from "react";
import { DRAWINGS } from "./animals";
import s from "./city-aquarium.module.css";
import { ANIMALS, clock } from "./data";

export function House() {
  const [id, setId] = useState(ANIMALS[4].id);
  const about = useRef<HTMLDivElement>(null);
  const animal = ANIMALS.find((a) => a.id === id) ?? ANIMALS[0];
  return (
    <section className={s.house} id="tanks" aria-labelledby="house-title">
      <div className={s.houseHead}>
        <h2 id="house-title">Down the old pump shaft</h2>
        <p>
          The station once lifted water out of the city. Now the harbour comes back in, and you walk
          down beside it, nine metres in all.
        </p>
      </div>
      <div className={s.section}>
        {ANIMALS.map((a) => {
          const Drawing = DRAWINGS[a.id];
          return (
            <button
              key={a.id}
              type="button"
              data-tank={a.id}
              aria-pressed={a.id === id}
              onClick={() => {
                setId(a.id);
                // On a phone the text is under the house: bring it into the picture
                if (innerWidth < 900)
                  about.current?.scrollIntoView({ block: "end", behavior: "smooth" });
              }}
            >
              <Drawing />
              <span>{a.tank}</span>
            </button>
          );
        })}
        <i className={s.door} aria-hidden="true" />
        {[0, 3, 6, 9].map((m) => (
          <em key={m} data-down={m}>
            {m ? `${m} m down` : "Street"}
          </em>
        ))}
      </div>
      <div className={s.about} ref={about} aria-live="polite">
        <p className={s.who}>{animal.name}</p>
        <h3>{animal.fact}</h3>
        <p>{animal.more}</p>
        <p>
          <b>Fed at {animal.fed.map(clock).join(", ")}</b>
        </p>
      </div>
    </section>
  );
}
