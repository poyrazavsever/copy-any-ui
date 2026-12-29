"use client";

import { useState } from "react";
import s from "./wedding-venue.module.css";

const PLANS = [
  ["Ceremony", "Orchard, under the pear trees", "East end of the barn, same chairs"],
  ["Drinks", "The yard", "Cart shed, open on one side"],
  ["Photographs", "Down by the brook", "Cart shed and the big doorway"],
  ["Parking", "Top field", "Gravel yard, 60 cars"],
];

function Barn() {
  return (
    <svg viewBox="0 0 1440 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <pattern
          id="wv-rain"
          width="46"
          height="92"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(14)"
        >
          <path d="M10 6v34M33 52v34" />
        </pattern>
        <linearGradient id="wv-fade" x2="0" y2="1">
          <stop offset="0.04" stopColor="#000" />
          <stop offset="0.45" stopColor="#fff" />
        </linearGradient>
        <mask id="wv-mask">
          <rect width="1440" height="460" fill="url(#wv-fade)" />
        </mask>
      </defs>
      <g className={s.trees}>
        <path d="M1268 250h14v150h-14ZM150 290h12v110h-12Z" />
        <circle cx="1275" cy="222" r="92" />
        <circle cx="156" cy="268" r="66" />
      </g>
      <path className={s.ground} d="M0 396H1440V460H0Z" />
      <path className={s.wall} d="M262 292H1150V396H262Z" />
      <path className={s.roof} d="M346 118H1128L1166 300H338Z" />
      <path className={s.roof} d="M262 246H338V300H246Z" />
      <path className={s.wall} d="M384 396V252L504 156L624 252V396Z" />
      <path className={s.light} d="M452 262H556V396H452Z" />
      <path className={s.leaf} d="M556 262H608V396H556ZM400 262H452V396H400Z" />
      <path
        className={s.light}
        d="M700 326h40v34h-40ZM800 326h40v34h-40ZM900 326h40v34h-40ZM1000 326h40v34h-40Z"
      />
      <g className={s.drops} mask="url(#wv-mask)">
        <rect width="1440" height="460" fill="url(#wv-rain)" />
      </g>
    </svg>
  );
}

export function Rain() {
  const [wet, setWet] = useState(true);
  return (
    <section className={s.rain} aria-labelledby="wv-rain-title" data-wet={wet}>
      <div className={s.sky}>
        <h2 id="wv-rain-title">{wet ? "And if it rains" : "And if it is dry"}</h2>
        <Barn />
      </div>
      <table>
        <caption>We decide together at ten in the morning. Changing over costs nothing.</caption>
        <thead>
          <tr>
            <td />
            <th scope="col">
              <button type="button" aria-pressed={!wet} onClick={() => setWet(false)}>
                Dry
              </button>
            </th>
            <th scope="col">
              <button type="button" aria-pressed={wet} onClick={() => setWet(true)}>
                Rain
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          {PLANS.map(([what, dry, rain]) => (
            <tr key={what}>
              <th scope="row">{what}</th>
              <td data-on={!wet}>{dry}</td>
              <td data-on={wet}>{rain}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
