"use client";

import { useState } from "react";
import s from "./law.module.css";

const items: [string, number, string][] = [
  ["First hour", 60, "Taken off the bill if you stay"],
  ["Reading a contract", 180, "Up to 30 pages, notes in two days"],
  ["A letter in our name", 95, "Often the letter is enough"],
  ["A will", 240, "One person, two visits, stored for free"],
  ["Checking a shop lease", 420, "With a call to the landlord’s side"],
  ["Half a day in court", 650, "Travel in the county included"],
];

export function Fees() {
  const [picked, setPicked] = useState<number[]>([0]);
  const total = picked.reduce((n, i) => n + items[i][1], 0);

  return (
    <section className={s.fees} id="fees" aria-labelledby="fees-title">
      <div className={s.feesHead}>
        <h2 id="fees-title">What it costs, before you ask</h2>
        <p>
          Tick what you think you need. The figure at the bottom is the one on the invoice, VAT
          included.
        </p>
      </div>
      <fieldset>
        <legend className={s.sr}>Services and their price</legend>
        {items.map(([name, price, note], i) => (
          <label key={name} className={s.fee}>
            <input
              type="checkbox"
              checked={picked.includes(i)}
              onChange={() =>
                setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))
              }
            />
            <span className={s.feeName}>{name}</span>
            <span className={s.dots} aria-hidden="true" />
            <span className={s.price}>£{price}</span>
            <span className={s.feeNote}>{note}</span>
          </label>
        ))}
      </fieldset>
      <p className={s.total} aria-live="polite">
        <span>{picked.length ? "Together" : "Nothing ticked"}</span>
        <strong>£{total.toLocaleString("en-GB")}</strong>
      </p>
    </section>
  );
}
