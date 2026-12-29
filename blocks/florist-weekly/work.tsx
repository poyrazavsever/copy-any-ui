"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import s from "./florist-weekly.module.css";
import { pounds } from "./fridays";

const rows = [
  {
    name: "Reception desk",
    what: "Fifteen stems in a vase we lend you",
    unit: "a desk",
    price: 42,
    start: 1,
  },
  {
    name: "Meeting room",
    what: "Eleven stems, low enough to talk across",
    unit: "a room",
    price: 30,
    start: 0,
  },
  {
    name: "Restaurant table",
    what: "One good stem in a small bottle",
    unit: "a table",
    price: 3.5,
    start: 12,
  },
];
const MOST = 60;

export function Work() {
  const [counts, setCounts] = useState(rows.map((r) => r.start));
  const net = rows.reduce((n, r, i) => n + r.price * counts[i], 0);
  const change = (i: number, by: number) =>
    setCounts((all) => all.map((n, j) => (i === j ? Math.max(0, Math.min(MOST, n + by)) : n)));
  return (
    <section className={s.work} id="work" aria-labelledby="fw-work-title">
      <div className={s.workHead}>
        <h2 id="fw-work-title">Offices and restaurants</h2>
        <p>
          We come before you open, take last week’s flowers away and wash the vases. One invoice a
          month, two weeks’ notice.
        </p>
      </div>
      <table>
        <caption className={s.hidden}>Prices for a week, before VAT</caption>
        <thead>
          <tr>
            <th scope="col">Where</th>
            <th scope="col">What</th>
            <th scope="col">A week, before VAT</th>
            <th scope="col">How many</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.name}>
              <th scope="row">{r.name}</th>
              <td>{r.what}</td>
              <td>
                {pounds(r.price)} {r.unit}
              </td>
              <td>
                <div className={s.stepper}>
                  <button
                    type="button"
                    aria-label={`Fewer: ${r.name}`}
                    disabled={counts[i] === 0}
                    onClick={() => change(i, -1)}
                  >
                    <Minus aria-hidden="true" />
                  </button>
                  <output>{counts[i]}</output>
                  <button
                    type="button"
                    aria-label={`More: ${r.name}`}
                    disabled={counts[i] === MOST}
                    onClick={() => change(i, 1)}
                  >
                    <Plus aria-hidden="true" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className={s.workSum}>
        <p aria-live="polite">
          <b>{pounds(net)}</b> a week, {pounds(Math.round(net * 120) / 100)} with VAT
        </p>
        <a className={s.button} href="mailto:work@stengel.example?subject=Flowers%20for%20work">
          Write to Anneke
        </a>
      </div>
    </section>
  );
}
