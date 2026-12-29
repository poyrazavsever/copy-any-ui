"use client";

import { useState } from "react";
import s from "./cafe-breakfast.module.css";

const MIN = 9;
const MAX = 20;
/** Pounds a head, the full spread with tea and filter coffee. */
const HEAD = 14;
const DEPOSIT = 5;

export function Groups() {
  const [people, setPeople] = useState(12);
  const near = Math.ceil(people / 2);
  const seats = Array.from({ length: people }, (_, i) => ({
    id: `seat ${i + 1}`,
    side: i < near ? "far" : "near",
    // Both long sides are centred on the same table.
    x: i < near ? i - (near - 1) / 2 : i - near - (people - near - 1) / 2,
  }));

  return (
    <section className={s.groups} id="groups" aria-labelledby="groups-title">
      <div className={s.groupsText}>
        <h2 id="groups-title">Nine or more? Take the long table</h2>
        <p>
          Everything on the list comes out in rounds, with tea and filter coffee. Tuesday to Friday
          from opening until noon.
        </p>
      </div>

      <svg
        className={s.longTable}
        viewBox="0 0 1000 210"
        role="img"
        aria-label={`Long table with ${people} seats`}
      >
        {seats.map((seat) => (
          <rect
            key={seat.id}
            x={500 + seat.x * 92 - 29}
            y={seat.side === "far" ? 14 : 150}
            width="58"
            height="46"
            rx="13"
            className={s.stool}
          />
        ))}
        <rect
          x={500 - near * 46 - 8}
          y="42"
          width={near * 92 + 16}
          height="126"
          rx="14"
          className={s.longTop}
        />
        {seats.map((seat) => (
          <circle
            key={seat.id}
            cx={500 + seat.x * 92}
            cy={seat.side === "far" ? 76 : 134}
            r="20"
            className={s.setting}
          />
        ))}
      </svg>

      <div className={s.groupForm}>
        <label htmlFor="group-size">
          <b>{people}</b> people
        </label>
        <input
          id="group-size"
          type="range"
          min={MIN}
          max={MAX}
          value={people}
          onChange={(e) => setPeople(Number(e.target.value))}
          style={{ backgroundSize: `${((people - MIN) / (MAX - MIN)) * 100}% 100%` }}
        />
        <p aria-live="polite">
          <b>£{people * HEAD}</b> at £{HEAD} each. £{people * DEPOSIT} deposit holds the table and
          comes off the bill.
        </p>
        <a className={s.button} href="mailto:groups@commonspoon.example">
          Write to us about a group
        </a>
      </div>
    </section>
  );
}
