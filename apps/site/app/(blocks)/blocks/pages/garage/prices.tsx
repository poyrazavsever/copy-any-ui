"use client";

import { useState } from "react";
import s from "./garage.module.css";
import { Wheel } from "./wheel";

/** Per wheel, in pounds: off and on, strip and fit, balance, puncture. `rim` is rim to tyre, `all` overall size. */
const sizes = [
  { id: "13-14", inch: 14, rim: 0.61, all: 0.84, p: [4, 8, 4, 16] },
  { id: "15", inch: 15, rim: 0.635, all: 0.87, p: [4, 9, 5, 18] },
  { id: "16", inch: 16, rim: 0.66, all: 0.9, p: [5, 10, 5, 18] },
  { id: "17", inch: 17, rim: 0.69, all: 0.93, p: [5, 11, 6, 20] },
  { id: "18", inch: 18, rim: 0.72, all: 0.955, p: [6, 13, 6, 22] },
  { id: "19", inch: 19, rim: 0.75, all: 0.98, p: [6, 15, 7, 24] },
  { id: "21", inch: 21, rim: 0.795, all: 1, p: [7, 19, 8, 28] },
];
const jobs = [
  "Wheel off and on",
  "Strip and fit the tyre",
  "Balance, weights included",
  "Puncture repair",
];
const air = [
  ["Leak test", "£20"],
  ["Compressor oil", "£10"],
  ["Regas, R134a", "£55"],
  ["Regas, R1234yf", "£110"],
];

const money = (n: number) => `£${Number.isInteger(n) ? n : n.toFixed(2)}`;

export function Prices() {
  const [i, setI] = useState(3);
  const [big, setBig] = useState(false);
  const size = sizes[i];
  const cost = (n: number) => (big ? n * 1.1 : n);
  const four = 4 * (size.p[0] + size.p[1] + size.p[2]);

  return (
    <div className={s.prices}>
      <div className={s.sizer}>
        <div style={{ transform: `scale(${size.all})` }}>
          <Wheel rim={size.rim} lazy />
        </div>
        <p aria-hidden="true">
          <span style={{ width: `${size.all * size.rim * 96.8}%` }} />
          {size.inch}″ rim
        </p>
      </div>

      <div className={s.table}>
        <fieldset className={s.sizes}>
          <legend>Wheel size, the number after the R on your tyre</legend>
          {sizes.map((z, n) => (
            <label key={z.id}>
              <input type="radio" name="size" checked={n === i} onChange={() => setI(n)} />
              <span>
                R{"\u2009"}
                {z.id}
              </span>
            </label>
          ))}
        </fieldset>
        <dl>
          {jobs.map((job, n) => (
            <div key={job}>
              <dt>{job}</dt>
              <dd key={`${i}${big}`}>{money(cost(size.p[n]))}</dd>
            </div>
          ))}
        </dl>
        <label className={s.check}>
          <input type="checkbox" checked={big} onChange={(e) => setBig(e.target.checked)} />
          <span>It is a 4x4 or a van, add 10%</span>
        </label>
        <p className={s.total} aria-live="polite">
          Four tyres fitted and balanced
          <strong key={`${i}${big}`}>{money(cost(four))}</strong>
        </p>
      </div>

      <div className={s.air}>
        <h3>Air conditioning</h3>
        <dl>
          {air.map(([job, price]) => (
            <div key={job}>
              <dt>{job}</dt>
              <dd>{price}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
