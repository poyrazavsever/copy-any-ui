"use client";

import { useState } from "react";
import s from "./saas-stock.module.css";

const SHOPS = [
  {
    name: "Kiosk",
    month: 12,
    phones: "1 phone",
    items: "300 products",
    places: "1 place",
    fronts: [1],
  },
  {
    name: "Corner shop",
    month: 24,
    phones: "4 phones",
    items: "3,000 products",
    places: "Shop and back room",
    fronts: [2],
  },
  {
    name: "Two shops",
    month: 46,
    phones: "10 phones",
    items: "10,000 products",
    places: "2 shops, 2 back rooms",
    fronts: [2, 2],
  },
];
const PANE = 74;

/** A shopfront of one or two windows and a door. */
function Front({ windows, x }: { windows: number; x: number }) {
  const w = windows * PANE + 58;
  const stripes = Array.from({ length: Math.floor(w / 24) }, (_, i) => i * 24);
  return (
    <g transform={`translate(${x} 0)`}>
      <path d={`M0 0h${w}v150H0z`} fill="var(--sec-bg)" />
      {Array.from({ length: windows }, (_, i) => i * PANE).map((at) => (
        <path key={at} d={`M${at + 12} 56h${PANE - 10}v62H${at + 12}z`} fill="var(--sec-pale)" />
      ))}
      <path d={`M${w - 44} 56h32v94h-32z`} fill="var(--sec-fg)" />
      <path d={`M${w - 38} 62h20v46h-20z`} fill="var(--sec-pale)" />
      <path d={`M0 22h${w}v22H0z`} fill="var(--sec-accent)" />
      {stripes.map((at) => (
        <path key={at} d={`M${at + 12} 22h12v22h-12z`} fill="var(--sec-bg)" />
      ))}
    </g>
  );
}

export function Price() {
  const [year, setYear] = useState(false);
  return (
    <section className={s.price} id="price" aria-labelledby="price-title">
      <div className={s.priceHead}>
        <h2 id="price-title">How big is your shop?</h2>
        <fieldset>
          <legend className={s.hidden}>Pay by</legend>
          <label>
            <input type="radio" name="pay" checked={!year} onChange={() => setYear(false)} />
            <span>By month</span>
          </label>
          <label>
            <input type="radio" name="pay" checked={year} onChange={() => setYear(true)} />
            <span>By year, two months free</span>
          </label>
        </fieldset>
      </div>
      <ul className={s.shops}>
        {SHOPS.map((x) => {
          const wide = x.fronts.reduce((t, n) => t + n * PANE + 58, 0) + (x.fronts.length - 1) * 10;
          return (
            <li key={x.name}>
              <svg
                viewBox={`0 0 ${wide} 150`}
                style={{ aspectRatio: `${wide} / 150` }}
                aria-hidden="true"
              >
                {x.fronts.map((n, i) => (
                  <Front key={i ? "second" : "first"} windows={n} x={i * (n * PANE + 68)} />
                ))}
              </svg>
              <h3>{x.name}</h3>
              <p className={s.sum}>
                <b>£{year ? x.month * 10 : x.month}</b> a {year ? "year" : "month"}
              </p>
              <p>{x.items}</p>
              <p>{x.phones}</p>
              <p>{x.places}</p>
            </li>
          );
        })}
      </ul>
      <p className={s.small}>
        Plus VAT. All sizes do everything on this page. Stop at the end of any month or paid year.
      </p>
    </section>
  );
}
