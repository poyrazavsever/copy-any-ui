"use client";

import { type CSSProperties, useState } from "react";
import { centimetres, HORSES } from "./horses";
import s from "./riding-school.module.css";

/** All eight on one line and at one scale, smallest first. Pick one to meet it. */
export function Yard() {
  const [name, setName] = useState("Conker");
  const horse = HORSES.find((h) => h.name === name) ?? HORSES[0];
  return (
    <>
      <fieldset className={s.line}>
        <legend className={s.hidden}>Pick a horse</legend>
        {HORSES.map((h) => (
          <label
            key={h.name}
            className={s.stall}
            style={{ "--cm": centimetres(h.hands), ...h.coat } as CSSProperties}
          >
            <input
              type="radio"
              name="horse"
              value={h.name}
              checked={h.name === name}
              onChange={() => setName(h.name)}
            />
            <svg viewBox="100 20 460 482" aria-hidden="true">
              <use href="#rs-horse" />
            </svg>
            <span>{h.name}</span>
          </label>
        ))}
      </fieldset>
      <div className={s.meet} aria-live="polite">
        <p className={s.meetName}>{horse.name}</p>
        <p className={s.temper}>{horse.temper}</p>
        <dl>
          <div>
            <dt>{horse.kind}</dt>
            <dd>
              {horse.hands} hands, {centimetres(horse.hands)} cm
            </dd>
          </div>
          <div>
            <dt>Suits</dt>
            <dd>{horse.suits}</dd>
          </div>
          <div>
            <dt>Carries</dt>
            <dd>Riders up to {horse.carries} kg, dressed to ride</dd>
          </div>
        </dl>
      </div>
    </>
  );
}
