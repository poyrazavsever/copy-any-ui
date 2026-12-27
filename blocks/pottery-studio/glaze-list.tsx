"use client";

import { glazes } from "./glazes";
import s from "./pottery-studio.module.css";
import { useStudio } from "./studio";

/** The same bowl twice: as it goes into the kiln and as it comes out. */
export function GlazeList() {
  const { glaze, setGlaze } = useStudio();
  return (
    <section className={s.glazes} id="glazes" aria-labelledby="glazes-title">
      <h2 id="glazes-title">Six buckets, and not one of them tells the truth</h2>
      <ul>
        {glazes.map((g) => (
          <li key={g.id}>
            {/* biome-ignore lint/performance/noImgElement: this block is copied into projects without next/image set up */}
            <img
              src={g.dull}
              width={672}
              height={448}
              loading="lazy"
              alt={`${g.name} before the fire: dull ${g.from}`}
            />
            {/* biome-ignore lint/performance/noImgElement: this block is copied into projects without next/image set up */}
            <img
              src={g.fired}
              width={672}
              height={448}
              loading="lazy"
              alt={`${g.name} after the fire: glossy ${g.to}`}
            />
            <div>
              <h3>{g.name}</h3>
              <p>{g.why}</p>
              <button
                type="button"
                aria-label={`Dip a bowl in ${g.name}`}
                aria-pressed={g.id === glaze}
                onClick={() => {
                  setGlaze(g.id);
                  document.getElementById("top")?.scrollIntoView();
                }}
              >
                Dip in this
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
