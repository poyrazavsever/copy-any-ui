"use client";

import { useState } from "react";
import { DOMAIN_YEAR, PLANS, YEAR_MONTHS } from "./data";
import s from "./saas-website-shop.module.css";

const ROWS: [what: string, page: string, counter: string][] = [
  ["Site for phone and desktop", "Yes", "Yes"],
  ["Price list you edit in place", "Yes", "Yes"],
  ["Opening hours, with holidays", "Yes", "Yes"],
  ["Your own domain, first year", "Yes", "Yes"],
  ["Mailboxes at your domain", "1", "5"],
  ["Photos", "50", "500"],
  ["Orders and bookings by message", "No", "Yes"],
  ["Changes we make for you", "No", "1 hour a month"],
  ["Help by phone from a person", "Yes", "Yes"],
  ["Download of everything", "Yes", "Yes"],
];

export function Prices() {
  const [yearly, setYearly] = useState(false);
  return (
    <>
      <section className={s.prices} id="prices" aria-labelledby="prices-title">
        <div className={s.pricesHead}>
          <h2 id="prices-title">Two prices</h2>
          <label className={s.yearly}>
            <input
              type="checkbox"
              role="switch"
              aria-checked={yearly}
              checked={yearly}
              onChange={(e) => setYearly(e.target.checked)}
            />
            <span aria-hidden="true" />
            Pay by the year, get two months free
          </label>
        </div>
        {PLANS.map((p) => (
          <div key={p.id} className={s.plan}>
            <p className={s.amount}>
              <b>£{yearly ? p.month * YEAR_MONTHS : p.month}</b> a {yearly ? "year" : "month"}
            </p>
            <div>
              <h3>{p.name}</h3>
              <p>{p.text}</p>
            </div>
            <a className={p.id === "page" ? s.outline : s.solid} href="#start">
              Start with {p.name}
            </a>
          </div>
        ))}
        <p className={s.small}>
          VAT included. 14 days free without a card.{" "}
          {yearly
            ? "You can stop at the end of any year."
            : "You can stop at the end of any month."}{" "}
          The domain is £{DOMAIN_YEAR} a year from the second year.
        </p>
      </section>

      <section className={s.included} aria-labelledby="included-title">
        <h2 id="included-title">What is included</h2>
        <table>
          <thead>
            <tr>
              <td />
              {PLANS.map((p) => (
                <th key={p.id} scope="col">
                  {p.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([what, ...cells]) => (
              <tr key={what}>
                <th scope="row">{what}</th>
                {cells.map((x, i) => (
                  <td key={PLANS[i].id} data-no={x === "No" || undefined}>
                    {x}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
