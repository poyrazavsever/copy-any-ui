"use client";

import { useState } from "react";
import { contains, type Diet, matches, pounds, sauces, shapeNames, small, sweet } from "./menu";
import s from "./pasta-bar.module.css";

/** Today's menu as one big run of text. The two switches push back what somebody does not eat. */
export function Board() {
  const [without, setWithout] = useState<Diet[]>([]);
  const off = (has: Diet[]) => has.some((d) => without.includes(d));
  const toggle = (d: Diet) =>
    setWithout((list) => (list.includes(d) ? list.filter((x) => x !== d) : [...list, d]));

  return (
    <section className={s.board} id="board" aria-labelledby="board-title">
      <header>
        <h2 id="board-title">Today on the board</h2>
        <fieldset className={s.chips}>
          <legend className={s.hidden}>Leave out</legend>
          <label>
            <input
              type="checkbox"
              checked={without.includes("meat")}
              onChange={() => toggle("meat")}
            />
            No meat or fish
          </label>
          <label>
            <input
              type="checkbox"
              checked={without.includes("dairy")}
              onChange={() => toggle("dairy")}
            />
            No dairy
          </label>
        </fieldset>
      </header>
      <ul className={s.wall}>
        {matches.map(({ shape, sauce, src }) => (
          <li key={shape} data-off={off(contains[sauce])}>
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img src={src} alt="" width={960} height={640} loading="lazy" />
            {shapeNames[shape]}, {sauces[sauce].line} <span>{pounds(sauces[sauce].price)}</span>
            {off(contains[sauce]) && <span className={s.hidden}>, not for you</span>}
          </li>
        ))}
      </ul>
      <div className={s.sides}>
        {[
          { title: "Before", list: small },
          { title: "After", list: sweet },
        ].map(({ title, list }) => (
          <div key={title}>
            <h3>{title}</h3>
            <ul>
              {list.map((d) => (
                <li key={d.name} data-off={off(d.has)}>
                  {d.name}
                  <span>{pounds(d.price)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p>
          The dough is durum semolina and water, no egg. Every plain bowl is vegan until the sauce
          goes on.
        </p>
      </div>
    </section>
  );
}
