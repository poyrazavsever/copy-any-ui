"use client";

import { useState } from "react";
import { MiniRing } from "./art";
import s from "./baker-simit.module.css";
import { BOXES, short } from "./data";

const times = (n: number, name: string) => Array.from({ length: n }, (_, i) => `${name}-${i}`);

export function BreakfastBox() {
  const [box, setBox] = useState(BOXES[1]);
  const p = box.people;
  return (
    <section className={s.boxed} id="box" aria-labelledby="box-title">
      <div className={s.boxHead}>
        <h2 id="box-title">Breakfast in a box</h2>
        <p>
          Everything a Turkish breakfast needs, on one tray. Order by 18:00 for the next morning on{" "}
          <a className={s.tel} href="tel:+441632960964">
            01632 960964
          </a>
          .
        </p>
        <div className={s.boxPick}>
          <fieldset>
            <legend>For how many people?</legend>
            {BOXES.map((b) => (
              <label key={b.people}>
                <input
                  type="radio"
                  name="simit-box"
                  checked={b === box}
                  onChange={() => setBox(b)}
                />
                <span>{b.people}</span>
              </label>
            ))}
          </fieldset>
          <p className={s.boxPrice} aria-live="polite">
            {short(box.price)}
          </p>
        </div>
        <p className={s.small}>Contains wheat, sesame, milk and egg.</p>
      </div>

      <ul className={s.box} data-people={p} aria-label={`In the box for ${p}`}>
        <li className={s.cRings}>
          <span className={s.many} aria-hidden="true">
            {times((p * 3) / 2, "ring").map((k) => (
              <MiniRing key={k} kind="plain" />
            ))}
          </span>
          <b>{(p * 3) / 2} rings</b>
        </li>
        <li className={s.cCheese}>
          <span className={s.many} aria-hidden="true">
            {times(p, "cheese").map((k) => (
              <i key={k} />
            ))}
          </span>
          <b>White cheese, {p * 75} g</b>
        </li>
        <li className={s.cOlives}>
          <span className={s.many} aria-hidden="true">
            {times(p * 5, "olive").map((k) => (
              <i key={k} />
            ))}
          </span>
          <b>Black olives, {p * 40} g</b>
        </li>
        <li className={s.cEggs}>
          <span className={s.many} aria-hidden="true">
            {times(p, "egg").map((k) => (
              <i key={k} />
            ))}
          </span>
          <b>{p} boiled eggs</b>
        </li>
        <li className={s.cTomato}>
          <span className={s.many} aria-hidden="true">
            {times(p, "tomato").map((k) => (
              <i key={k} />
            ))}
          </span>
          <b>{p} tomatoes</b>
        </li>
        <li className={s.cHoney}>
          <span className={s.many} aria-hidden="true">
            {times(p / 2, "honey").map((k) => (
              <i key={k} />
            ))}
          </span>
          <b>Honey and clotted cream</b>
        </li>
        <li className={s.cTea}>
          <b>Tea, {p === 4 ? "1 litre" : `${p / 4} litres`} in a flask</b>
        </li>
      </ul>
    </section>
  );
}
