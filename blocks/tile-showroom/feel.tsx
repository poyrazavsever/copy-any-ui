"use client";

import { useFloor } from "./floor-context";
import s from "./tile-showroom.module.css";
import { FEELS, type Feel as FeelId, TILES } from "./tiles";

const ROWS: { feel: FeelId; ramp: string; touch: string; use: string }[] = [
  {
    feel: "glossy",
    ramp: "#d56d8a",
    touch: "Smooth as a plate. Bounces light into a dark room and wipes clean in one go.",
    use: "Walls, and floors that stay dry. Slippery when wet.",
  },
  {
    feel: "matt",
    ramp: "#11606b",
    touch: "Like an eggshell. No reflections, and it forgives a few water marks.",
    use: "Kitchens, halls and most family bathrooms.",
  },
  {
    feel: "rough",
    ramp: "#43755a",
    touch: "Like fine sandpaper. You feel it through a sock, and it takes a brush to clean.",
    use: "Shower floors, porches and back doors.",
  },
];

/** Each ramp climbs at the true angle where its class begins. */
function Ramp({ feel, colour }: { feel: FeelId; colour: string }) {
  const { from } = FEELS[feel];
  const rise = 480 * Math.tan((from * Math.PI) / 180);
  return (
    <svg
      className={s.ramp}
      viewBox={`0 0 480 ${rise.toFixed(1)}`}
      role="img"
      aria-label={`A ramp of ${from} degrees`}
    >
      <path d={`M0 ${rise.toFixed(1)}L480 0V${rise.toFixed(1)}Z`} fill={colour} />
    </svg>
  );
}

export function Feel() {
  const { tile, setTile } = useFloor();
  return (
    <section className={s.feel} id="feel" aria-labelledby="feel-title">
      <h2 id="feel-title">Run a hand over it, then ask how it grips</h2>
      <div className={s.ramps}>
        {ROWS.map(({ feel, ramp, touch, use }) => {
          const { name, grade, from, to } = FEELS[feel];
          return (
            <article key={feel}>
              <div className={s.rampBox}>
                <p className={s.grade}>
                  <b>{grade}</b>
                  <span>
                    {from}° to {to}°
                  </span>
                </p>
                <Ramp feel={feel} colour={ramp} />
              </div>
              <h3>{name}</h3>
              <p>{touch}</p>
              <p className={s.use}>{use}</p>
              <ul>
                {TILES.filter((t) => t.feel === feel).map((t) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      aria-pressed={t.id === tile.id}
                      aria-label={`Lay ${t.name} in the room`}
                      onClick={() => {
                        setTile(t.id);
                        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                        document
                          .getElementById("lay")
                          ?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
                      }}
                    >
                      <span
                        className={s.face}
                        data-feel={t.feel}
                        style={{ backgroundColor: t.colour }}
                      />
                      {t.name}
                    </button>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
      <div className={s.slip}>
        <h3>What the R number means</h3>
        <p>
          In the test somebody in work boots walks on an oiled ramp while it is slowly tilted. The
          angle where they start to slip gives the class. R9 is the lowest, not a mark of safety;
          the scale ends at R13.
        </p>
        <p>
          It compares one tile with another. It cannot promise that nobody slips: water, soap, wear
          and the wrong cleaner all change a floor. For bare feet in a shower there is a separate
          class, A, B or C. Ask us for the test sheet of your tile.
        </p>
      </div>
    </section>
  );
}
