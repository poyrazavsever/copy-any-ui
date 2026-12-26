"use client";

import { useState } from "react";
import { forms } from "./forms";
import s from "./museum.module.css";

/*
 * Six rooms around one hall, laid out like the cells they are about. The rooms touch, a gap in the
 * shared wall is a door.
 */
const size = 172;
const point = (r: number, degrees: number) => {
  const a = (degrees * Math.PI) / 180;
  return [Math.cos(a) * r, Math.sin(a) * r].map((n) => Math.round(n * 10) / 10);
};
const hexagon = (r: number) =>
  Array.from({ length: 6 }, (_, i) => point(r, i * 60 - 30).join()).join(" ");
const rooms = forms.map((form, i) => {
  const [x, y] = point(size * Math.sqrt(3), i * 60 - 120);
  return { form, x, y, angle: i * 60 - 120 };
});

export function Plan() {
  const [open, setOpen] = useState(0);
  const { form } = rooms[open];
  return (
    <section className={s.plan} id="rooms" aria-labelledby="plan-title">
      <div className={s.planText}>
        <h2 id="plan-title">Six rooms around one hall</h2>
        <p className={s.planLead}>
          Walk them in any order. All of them together take{" "}
          {forms.reduce((t, f) => t + f.minutes, 0)} minutes, longer if you like chalk.
        </p>
        <div className={s.room} aria-live="polite">
          <h3>
            Room {open + 1}, {form.name}
          </h3>
          <p>{form.room}</p>
          <p className={s.minutes}>{form.minutes} minutes, step-free</p>
        </div>
      </div>

      <div className={s.map}>
        <svg viewBox="-486 -446 972 892" aria-hidden="true">
          {rooms.map(({ form: f, x, y }, i) => (
            <g key={f.id} transform={`translate(${x} ${y})`} data-open={i === open || undefined}>
              <polygon className={s.floor} points={hexagon(size - 5)} />
            </g>
          ))}
          <polygon className={s.hall} points={hexagon(size - 5)} />
          {rooms.map(({ form: f, angle }, i) => (
            <g key={f.id} transform={`rotate(${angle})`} data-open={i === open || undefined}>
              <path className={s.door} d={`M${size * 0.866} -30V30`} />
              <path className={s.way} d={`M0 0H${size * 0.866 + 62}`} pathLength="1" />
            </g>
          ))}
          <circle className={s.you} r="9" />
        </svg>
        {rooms.map(({ form: f, x, y }, i) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={i === open}
            aria-label={`Room ${i + 1}, ${f.name}`}
            style={{ left: `${((x + 486) / 972) * 100}%`, top: `${((y + 446) / 892) * 100}%` }}
            onClick={() => setOpen(i)}
          >
            <img src={f.still} alt="" loading="lazy" />
            <span>{i + 1}</span>
          </button>
        ))}
        <span className={s.here} aria-hidden="true">
          Hall
        </span>
      </div>
    </section>
  );
}
