"use client";

import { useState } from "react";
import s from "./apartment-building.module.css";

const paces = [
  { id: "foot", name: "On foot", speed: 80, words: "on foot" },
  { id: "slow", name: "With a small child", speed: 50, words: "with a small child" },
  { id: "bike", name: "By bicycle", speed: 230, words: "by bicycle" },
];
const places = [
  { name: "Bus stop", metres: 90, text: "Lines 4 and 11" },
  { name: "Primary school", metres: 320, text: "One road to cross" },
  { name: "River path", metres: 480, text: "Flat, lit until eleven" },
  { name: "Market square", metres: 640, text: "Market on Wednesdays" },
  { name: "Doctor and chemist", metres: 880, text: "Both in Tithe Court" },
  { name: "Railway station", metres: 1120, text: "Lifts to all platforms" },
];
const LONGEST = 1250;

export function Walk() {
  const [id, setId] = useState("foot");
  const pace = paces.find((p) => p.id === id) ?? paces[0];
  const minutes = (metres: number) => Math.max(1, Math.round(metres / pace.speed));
  const last = places[places.length - 1];
  return (
    <section className={s.walk} id="walk" aria-labelledby="walk-title">
      <h2 id="walk-title" aria-live="polite">
        The station is {minutes(last.metres)} minutes away {pace.words}
      </h2>
      <fieldset className={s.paces}>
        <legend>How you travel</legend>
        {paces.map((p) => (
          <label key={p.id}>
            <input type="radio" name="pace" checked={p.id === id} onChange={() => setId(p.id)} />
            <span>{p.name}</span>
          </label>
        ))}
      </fieldset>
      <ol className={s.road}>
        {places.map((p) => (
          <li
            key={p.name}
            style={{ "--at": `${(p.metres / LONGEST) * 100}%` } as React.CSSProperties}
          >
            <b>
              {minutes(p.metres)} <span>min</span>
            </b>
            <h3>{p.name}</h3>
            <p>
              {p.metres.toLocaleString("en-GB")} m. {p.text}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
