"use client";

import { bestFor, fromShade, TEAM, toShade } from "./plan";
import s from "./salon-colour.module.css";
import { useColour } from "./state";
import { toneVars } from "./swatches";

export function Team() {
  const { from, to } = useColour();
  return (
    <section className={s.team} id="team" aria-labelledby="team-title">
      <div className={s.teamHead}>
        <h2 id="team-title">Four people, four strengths</h2>
        <p>
          For {fromShade(from).name} to {toShade(to).name}, ask for{" "}
          <strong>{bestFor(from, to).name}</strong>.
        </p>
      </div>
      <ul>
        {TEAM.map((t) => (
          <li key={t.id} style={toneVars(t.tones)}>
            <svg viewBox="0 0 360 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
              <use href="#sc-fall" />
            </svg>
            <div>
              <h3>{t.name}</h3>
              <p className={s.best}>{t.best}</p>
              <p>{t.about}</p>
              <p className={s.days}>In on {t.days.map((d) => d.slice(0, 3)).join(", ")}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
