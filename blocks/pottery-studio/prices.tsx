"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import s from "./pottery-studio.module.css";

/** Pence, so the sums stay whole. */
const DAY = 2200;
const CLAY = 140;
const FIRE = 500;
/** A bowl takes 500 g of wet clay and leaves the kiln at 400 g. */
const perBowl = CLAY * 0.5 + FIRE * 0.4;
const money = (p: number) => `£${(p / 100).toFixed(2)}`;

const rows = [
  ["A day at the bench", "Wheel, tools, towel", "£22"],
  ["Ten days", "No end date", "£180"],
  ["A month", "Any day we are open", "£95"],
  ["Clay", "Stoneware, a kilo", "£1.40"],
  ["Firing", "Glaze included, a kilo", "£5"],
];

export function Prices() {
  const [bowls, setBowls] = useState(6);
  return (
    <section className={s.prices} id="prices" aria-labelledby="prices-title">
      <h2 id="prices-title">You pay for clay, heat and a chair</h2>
      <dl>
        {rows.map(([what, note, price]) => (
          <div key={what}>
            <dt>
              {what} <span>{note}</span>
            </dt>
            <dd>{price}</dd>
          </div>
        ))}
      </dl>
      <div className={s.sum}>
        <p id="bowls">
          So one day and{" "}
          <span className={s.count}>
            <button
              type="button"
              aria-label="One bowl less"
              disabled={bowls < 2}
              onClick={() => setBowls(bowls - 1)}
            >
              <Minus aria-hidden="true" />
            </button>
            <output>{bowls}</output>
            <button
              type="button"
              aria-label="One bowl more"
              disabled={bowls > 11}
              onClick={() => setBowls(bowls + 1)}
            >
              <Plus aria-hidden="true" />
            </button>
          </span>{" "}
          {bowls === 1 ? "bowl comes" : "bowls come"} to{" "}
          <output className={s.total}>{money(DAY + bowls * perBowl)}</output>
        </p>
        <p>
          {money(DAY)} bench, {money(bowls * CLAY * 0.5)} clay, {money(bowls * FIRE * 0.4)} firing.
        </p>
      </div>
    </section>
  );
}
