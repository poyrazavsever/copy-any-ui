"use client";

import { useState } from "react";
import s from "./saas-delivery-route.module.css";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const ROUNDS = [
  { name: "Cafés and shops", stops: 6, days: [0, 1, 2, 3, 4, 5] },
  { name: "Hotels and restaurants", stops: 4, days: [1, 3, 4] },
  { name: "Bread to the door", stops: 5, days: [2] },
  { name: "Weekly flowers", stops: 8, days: [5] },
];

/** One dot for each stop, in two rows. */
function Dots({ count }: { count: number }) {
  const wide = Math.ceil(count / 2);
  return (
    <svg viewBox="0 0 64 32" aria-hidden="true">
      {Array.from({ length: count }, (_, n) => ({
        x: 32 + ((n % wide) - (wide - 1) / 2) * 15,
        y: n < wide ? 8.5 : 23.5,
      })).map(({ x, y }) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r="5" />
      ))}
    </svg>
  );
}

export function Week() {
  const [on, setOn] = useState(() => ROUNDS.map((r) => DAYS.map((_, d) => r.days.includes(d))));
  const totals = DAYS.map((_, d) =>
    ROUNDS.reduce((sum, r, i) => sum + (on[i][d] ? r.stops : 0), 0),
  );
  const all = totals.reduce((a, b) => a + b, 0);
  const most = Math.max(...totals);
  const longest = DAYS.filter((_, d) => totals[d] === most);

  return (
    <section className={s.week} id="week" aria-labelledby="week-title">
      <div className={s.weekText}>
        <h2 id="week-title">Set the week once</h2>
        <p aria-live="polite">
          {all
            ? `${all} stops a week. ${longest.join(" and ")} ${longest.length > 1 ? "are" : "is"} the longest, with ${most}.`
            : "An empty week. Tap a square to add a round."}
        </p>
      </div>
      <div className={s.grid}>
        <div className={s.days} aria-hidden="true">
          {DAYS.map((d) => (
            <span key={d}>{d.slice(0, 3)}</span>
          ))}
        </div>
        {ROUNDS.map((r, i) => (
          <fieldset key={r.name} className={s.round}>
            <legend>{r.name}</legend>
            {DAYS.map((d, k) => (
              <button
                key={d}
                type="button"
                aria-pressed={on[i][k]}
                aria-label={`${r.name}, ${d}, ${r.stops} stops`}
                onClick={() =>
                  setOn(on.map((row, a) => (a === i ? row.map((v, b) => (b === k ? !v : v)) : row)))
                }
              >
                <Dots count={r.stops} />
              </button>
            ))}
          </fieldset>
        ))}
        <dl className={s.totals}>
          {DAYS.map((d, k) => (
            <div key={d}>
              <dt>{d}</dt>
              <dd data-most={(most > 0 && totals[k] === most) || undefined}>{totals[k]}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
