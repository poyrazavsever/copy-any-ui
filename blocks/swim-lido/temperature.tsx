"use client";

import { type CSSProperties, useState } from "react";
import { PER_DEGREE, VOLUME, weeks } from "./lido";
import s from "./swim-lido.module.css";

const [W, H, LOW, HIGH] = [1000, 300, 10, 26];
const xAt = (i: number) => (i / (weeks.length - 1)) * W;
const yAt = (t: number) => H - ((t - LOW) / (HIGH - LOW)) * H;
const line = (key: "air" | "water") =>
  weeks.map((w, i) => `${i ? "L" : "M"}${xAt(i).toFixed(1)} ${yAt(w[key]).toFixed(1)}`).join("");
const number = new Intl.NumberFormat("en-GB");

export function Temperature() {
  const [i, setI] = useState(8);
  const week = weeks[i];
  const change = i ? Math.round((week.water - weeks[i - 1].water) * 10) / 10 : 0;
  const energy = Math.round(Math.abs(change) * PER_DEGREE);

  return (
    <section id="water" className={s.water} aria-labelledby="water-title">
      <h2 id="water-title">By August the water is warmer than the air</h2>
      <p className={s.degrees} data-floor aria-live="polite">
        <span data-line>{week.water.toFixed(1)}°</span>
      </p>
      <div className={s.chart} style={{ "--at": i / (weeks.length - 1) } as CSSProperties}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <path d={`${line("water")}L${W} ${H}L0 ${H}Z`} className={s.body} />
          <path d={line("air")} className={s.airLine} vectorEffect="non-scaling-stroke" />
          <path d={line("water")} className={s.waterLine} vectorEffect="non-scaling-stroke" />
        </svg>
        <div className={s.mark} aria-hidden="true">
          <i style={{ top: `${(yAt(week.air) / H) * 100}%` }} data-air="" />
          <i style={{ top: `${(yAt(week.water) / H) * 100}%` }} />
        </div>
        <input
          type="range"
          min={0}
          max={weeks.length - 1}
          value={i}
          onChange={(e) => setI(Number(e.target.value))}
          aria-label="Week of the season"
          aria-valuetext={`Week of ${week.name}: water ${week.water} degrees, air ${week.air} degrees`}
        />
        <ol className={s.months} aria-hidden="true">
          {weeks.map((w, n) =>
            n === 0 || w.month !== weeks[n - 1].month ? (
              <li key={w.month} style={{ left: `${(n / (weeks.length - 1)) * 100}%` }}>
                {w.month}
              </li>
            ) : null,
          )}
        </ol>
      </div>
      <dl className={s.reading}>
        <div>
          <dt>Week of</dt>
          <dd>{week.name}</dd>
        </div>
        <div>
          <dt>
            <i data-air="" aria-hidden="true" />
            Air
          </dt>
          <dd>{week.air.toFixed(1)}°</dd>
        </div>
        <div>
          <dt>
            <i aria-hidden="true" />
            Water
          </dt>
          <dd>{week.water.toFixed(1)}°</dd>
        </div>
      </dl>
      <p className={s.sum}>
        {change === 0
          ? "No change since last week. "
          : `${change > 0 ? "Up" : "Down"} ${Math.abs(change).toFixed(1)}° in a week. One degree in ${number.format(VOLUME)} cubic metres takes ${number.format(PER_DEGREE)} kilowatt hours, so ${change > 0 ? "the sun put in" : "the nights took out"} ${number.format(energy)}.`}
        {change > 0 && " No bill came."}
      </p>
    </section>
  );
}
