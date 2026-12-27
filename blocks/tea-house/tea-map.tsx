"use client";

import { type CSSProperties, useState } from "react";
import { places } from "./shop";
import { useHouse } from "./store";
import s from "./tea-house.module.css";
import { type Kind, teaById, teaColour, teas } from "./teas";

const kinds: ("All" | Kind)[] = ["All", "White", "Green", "Oolong", "Black", "Dark", "Herbal"];
const [COOL, HOT] = [56, 104];
const up = (water: number) => ((water - COOL) / (HOT - COOL)) * 100;

/** Twelve cups from above. Height is the heat of the water, left to right is strength. */
export function TeaMap() {
  const { pick } = useHouse();
  const [kind, setKind] = useState<(typeof kinds)[number]>("All");
  const [open, setOpen] = useState("tieguanyin");
  const fits = (k: Kind) => kind === "All" || k === kind;

  return (
    <section className={s.teas} id="teas" aria-labelledby="teas-title">
      <div className={s.teasHead}>
        <h2 id="teas-title">Twelve teas, twelve waters</h2>
        <fieldset className={s.kinds}>
          <legend className={s.hidden}>Show only</legend>
          {kinds.map((k) => (
            <label key={k}>
              <input
                type="radio"
                name="kind"
                checked={k === kind}
                onChange={() => {
                  setKind(k);
                  const first = teas.find((t) => t.kind === k);
                  if (first && teaById(open).kind !== k) setOpen(first.id);
                }}
              />
              <span>{k}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className={s.map}>
        <div className={s.grid} aria-hidden="true">
          {[60, 70, 80, 90, 100].map((w) => (
            <span key={w} style={{ bottom: `${up(w)}%` }}>
              {w} °C
            </span>
          ))}
          <p>
            <span>Whisper</span>
            <span>Shout</span>
          </p>
        </div>
        <ul>
          {teas.map((t) => {
            const on = t.id === open;
            return (
              <li key={t.id} data-off={!fits(t.kind) || undefined} data-on={on || undefined}>
                <button
                  type="button"
                  className={s.spot}
                  aria-expanded={on}
                  aria-controls={`tea-${t.id}`}
                  disabled={!fits(t.kind)}
                  onClick={() => setOpen(t.id)}
                  style={
                    {
                      "--x": t.strength,
                      "--y": `${up(t.water)}%`,
                      "--h": up(t.water) / 100,
                      "--tea": teaColour(t),
                      "--deep": teaColour(t, 1.5),
                    } as CSSProperties
                  }
                >
                  <i aria-hidden="true" />
                  <span>{t.name}</span>
                  <small>{t.water} °C</small>
                </button>
                <article id={`tea-${t.id}`} className={s.card} hidden={!on}>
                  <h3>{t.name}</h3>
                  <p className={s.place}>{t.place}</p>
                  <p className={s.taste}>{t.taste}.</p>
                  <dl>
                    <div>
                      <dt>Water</dt>
                      <dd>{t.water} °C</dd>
                    </div>
                    <div>
                      <dt>Time</dt>
                      <dd>{t.minutes} min</dd>
                    </div>
                    <div>
                      <dt>Leaf</dt>
                      <dd>{t.grams} g</dd>
                    </div>
                  </dl>
                  <p className={s.fact}>{t.fact}</p>
                  <a className={s.button} href={places.timer} onClick={() => pick(t.id)}>
                    Steep this one
                  </a>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
