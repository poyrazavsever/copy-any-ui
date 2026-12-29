"use client";

import { useState } from "react";
import { ACCESS, type AccessId, pounds } from "./data";
import { main, scaffold, VIEW } from "./geometry";
import { HouseView } from "./house-view";
import s from "./roofer.module.css";

const front = scaffold([6.4, 11.4], [7.8, 8.8], [3, 1], [2, 4.3], 5.5);
const wing = scaffold([0.9, 6.3], [10.6, 11.5], [3, 1], [2, 4.3], 5.5);
const end = scaffold([14.9, 15.7], [1, 6.4], [1, 3], [2], 3.2);
const SETS: Record<AccessId, { poles: string; boards: string }[]> = {
  tower: [scaffold([8.6, 10], [7.8, 8.9], [1, 1], [2, 4], 5.2)],
  chimney: [scaffold([5.3, 7.9], [5, 6], [2, 1], [main(5)], main(5) + 1.1, main)],
  side: [front],
  house: [end, front, wing],
};

const yes = () => true;

export function Scaffolding() {
  const [on, setOn] = useState<AccessId>("side");
  return (
    <section className={s.access} id="scaffolding" aria-labelledby="access-title">
      <svg
        className={s.accessArt}
        viewBox={`${VIEW.x + 60} ${VIEW.y} ${VIEW.w - 60} ${VIEW.h}`}
        role="img"
        aria-label={`The house with scaffolding: ${ACCESS.find((a) => a.id === on)?.name}`}
      >
        <HouseView mended={yes} />
        {ACCESS.map((a) => (
          <g key={a.id} className={s.poles} data-on={a.id === on}>
            {SETS[a.id].map((set) => (
              <g key={set.boards.slice(0, 24)}>
                <path d={set.boards} className={s.boards} />
                <path d={set.poles} />
              </g>
            ))}
          </g>
        ))}
      </svg>
      <div className={s.accessText}>
        <h2 id="access-title">Scaffolding has its own price, and here it is</h2>
        <fieldset aria-label="Kind of scaffolding">
          {ACCESS.map((a) => (
            <button key={a.id} type="button" aria-pressed={a.id === on} onClick={() => setOn(a.id)}>
              <b>{a.name}</b>
              <span>{a.use}</span>
              <em>{pounds(a.price)}</em>
            </button>
          ))}
        </fieldset>
        <p className={s.small}>
          Up to three weeks, put up and taken down, VAT included. If we run late, the extra weeks
          are ours to pay.
        </p>
      </div>
    </section>
  );
}
