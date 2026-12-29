"use client";

import { type CSSProperties, useState } from "react";
import s from "./kids-shoes.module.css";
import { ShoeArt } from "./shoe-art";
import { shoeById } from "./shoes";

const POINTS = [
  {
    name: "Toe",
    x: 82,
    y: 60,
    good: "Your thumb lies flat between the longest toe and the end.",
    bad: "you feel the toe straight away.",
  },
  {
    name: "Side",
    x: 62,
    y: 63,
    good: "Pinch the widest part. A little of the upper moves between your fingers.",
    bad: "it is tight as a drum, or the foot bulges over the sole.",
  },
  {
    name: "Heel",
    x: 11,
    y: 49,
    good: "Fasten it and ask for ten steps. The heel stays down.",
    bad: "it lifts at every step, even with the straps closed.",
  },
];

export function Fit() {
  const [on, setOn] = useState(0);
  return (
    <section className={s.fit} id="fit" aria-labelledby="fit-title">
      <h2 id="fit-title">Press here, here and here</h2>
      <div className={s.fitArt}>
        <ShoeArt id="dash" colour={shoeById("dash").colours[1]} box="16 34 176 96" />
        {POINTS.map((p, i) => (
          <button
            key={p.name}
            type="button"
            className={s.point}
            style={{ "--x": `${p.x}%`, "--y": `${p.y}%` } as CSSProperties}
            aria-pressed={on === i}
            aria-label={`Press the ${p.name.toLowerCase()}`}
            onClick={() => setOn(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <ol className={s.points}>
        {POINTS.map((p, i) => (
          <li key={p.name} className={on === i ? s.pointOn : undefined}>
            <h3>
              {i + 1}. {p.name}
            </h3>
            <p>{p.good}</p>
            <p>
              <b>Wrong if</b> {p.bad}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
