"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import s from "./architect.module.css";

const index = [
  ["Casa Cava", "House in a closed quarry", "Trevi", "2025"],
  ["Santa Lucia", "Chapel for forty people", "Norcia", "2023"],
  ["The Long Cellar", "Wine store and tasting room", "Montefalco", "2022"],
  ["Rooms at Pale", "Six guest rooms in a mill", "Foligno", "2020"],
  ["Two Yards", "House for two brothers", "Spello", "2018"],
];

export function Works() {
  const [all, setAll] = useState(false);
  return (
    <section className={s.works} id="works" aria-labelledby="works-title">
      <div className={s.grid}>
        <figure className={s.tall}>
          {/* Photo: Unsplash 1741524915518-3ee884ae7928, graded */}
          {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
          <img
            src="/blocks/architect/passage.webp"
            alt="Thick concrete columns that open into vaults, with one patch of sun on the floor"
            width={1040}
            height={1290}
            loading="lazy"
          />
          <figcaption>
            <span>The Long Cellar</span>
            Montefalco, 2022
          </figcaption>
        </figure>

        <div className={s.lead}>
          <h2 id="works-title">
            Heavy walls.
            <br />
            Slow light.
          </h2>
          <p>
            We draw a building once we have stood on its ground at eight, at noon and at five. The
            openings come from that day. The rest is wall.
          </p>
          <button
            type="button"
            className={s.textButton}
            aria-expanded={all}
            aria-controls="works-index"
            onClick={() => setAll(!all)}
          >
            {all ? "Fold the list" : "View all works"}
            <ArrowRight aria-hidden />
          </button>
        </div>

        <figure className={s.wide}>
          {/* Photo: Unsplash 1790513266187-9e79b9fb848c, graded */}
          {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
          <img
            src="/blocks/architect/sun-wall.webp"
            alt="Rough cast wall meeting smooth plaster in raking sun"
            width={900}
            height={540}
            loading="lazy"
          />
          <figcaption>
            <span>West wall, 17.40</span>
            Cast lime and sand
          </figcaption>
        </figure>

        <figure className={s.small}>
          {/* Photo: Unsplash 1684846100473-f08fc22f5286, graded */}
          {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
          <img
            src="/blocks/architect/joint.webp"
            alt="The rounded edge of a dark oak table"
            width={640}
            height={576}
            loading="lazy"
          />
          <figcaption>
            <span>Refectory table</span>
            Smoked oak
          </figcaption>
        </figure>

        <figure className={s.last}>
          {/* Photo: Unsplash 1633856858940-42229cb53dd3, graded */}
          {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
          <img
            src="/blocks/architect/pale-table.webp"
            alt="A stoneware plate on creased linen"
            width={640}
            height={576}
            loading="lazy"
          />
          <figcaption>
            <span>Guest room at Pale</span>
            Washed linen
          </figcaption>
        </figure>
      </div>

      <div className={s.fold} data-open={all} id="works-index" inert={!all}>
        <div>
          <ul>
            {index.map(([name, what, where, year]) => (
              <li key={name}>
                <span>{name}</span>
                <span>{what}</span>
                <span>{where}</span>
                <span>{year}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
