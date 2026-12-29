"use client";

import { type CSSProperties, useState } from "react";
import { pounds, type ToppingId, TRAY, trays } from "./menu";
import s from "./night-pizza.module.css";

const ORDER: { key: string; id: ToppingId }[] = [
  { key: "a", id: "pepperoni" },
  { key: "b", id: "margherita" },
  { key: "c", id: "potato" },
  { key: "d", id: "mushroom" },
  { key: "e", id: "pineapple" },
  { key: "f", id: "courgette" },
  { key: "g", id: "anchovy" },
  { key: "h", id: "margherita" },
];

const SQUARES = Array.from({ length: TRAY.squares }, (_, i) => ({
  key: `s${i}`,
  x: (i % 5) * 100,
  y: Math.floor(i / 5) * 100,
}));

export function Trays() {
  const [people, setPeople] = useState(14);
  const { count, spare, total } = trays(people);
  const name = `${count} ${count === 1 ? "tray" : "trays"}`;

  return (
    <section className={s.trays} id="trays" aria-labelledby="trays-title">
      <div className={s.traysText}>
        <h2 id="trays-title">Still at the office?</h2>
        <p className={s.lead}>
          A tray is 60 by 40 cm, cut into {TRAY.squares} squares, one topping each. We count{" "}
          {TRAY.each} squares a person.
        </p>
        <label className={s.people}>
          <span>
            For <b>{people}</b> people
          </span>
          <input
            type="range"
            className={s.range}
            min={4}
            max={60}
            value={people}
            onChange={(e) => setPeople(Number(e.target.value))}
            style={{ "--at": `${((people - 4) / 56) * 100}%` } as CSSProperties}
          />
        </label>
        <p className={s.trayPrice} aria-live="polite">
          <b>{pounds(total)}</b>
          <span>
            {name} at {pounds(TRAY.pence)},{" "}
            {spare ? `${spare} ${spare === 1 ? "square" : "squares"} over` : "nothing left over"}
          </span>
        </p>
        <a
          className={s.button}
          href={`mailto:trays@ottavo.example?subject=${encodeURIComponent(`${name} for ${people} people`)}`}
        >
          Ask for {name}
        </a>
        <p>Write before 15:00 and collect the same evening, from 17:00.</p>
      </div>
      <div className={s.trayRack} aria-hidden="true">
        {ORDER.slice(0, count).map(({ key, id }) => (
          <svg key={key} viewBox="-20 -20 540 340" aria-hidden="true">
            <rect x="-18" y="-18" width="536" height="336" rx="22" className={s.trayTin} />
            <rect x="-6" y="-6" width="512" height="312" rx="10" className={s.trayCrust} />
            {SQUARES.map((q) => (
              <use key={q.key} href={`#np-square-${id}`} x={q.x} y={q.y} />
            ))}
          </svg>
        ))}
      </div>
    </section>
  );
}
