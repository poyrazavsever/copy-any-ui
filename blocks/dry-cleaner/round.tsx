"use client";

import { type FormEvent, useState } from "react";
import s from "./dry-cleaner.module.css";
import { DAYS, ROUND, short } from "./goods";

const OPEN_DAYS = DAYS.slice(0, 6);

export function Round() {
  const [at, setAt] = useState(0);
  const [street, setStreet] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const stop = ROUND[at];

  const choose = (index: number) => {
    setAt(index);
    setDone(null);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (street.trim()) setDone(street.trim());
  };

  return (
    <section className={s.round} id="round" aria-labelledby="round-title">
      <div className={s.roundHead}>
        <h2 id="round-title">The van comes round once a week</h2>
        <p>
          Between 6 and 8 in the evening. £4.00 for there and back, nothing if your ticket is £30.00
          or more.
        </p>
      </div>

      <table className={s.roundTable}>
        <caption className={s.srOnly}>Pickup and return day for each district</caption>
        <thead>
          <tr>
            <th scope="col">District</th>
            {OPEN_DAYS.map((day) => (
              <th scope="col" key={day}>
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROUND.map((row, index) => (
            <tr key={row.district} data-on={index === at || undefined}>
              <th scope="row">
                <button type="button" aria-pressed={index === at} onClick={() => choose(index)}>
                  {row.district}
                </button>
              </th>
              {OPEN_DAYS.map((day, column) => {
                const kind =
                  column === row.collect ? "Pick up" : column === row.back ? "Bring back" : null;
                return (
                  <td key={day} data-kind={kind ?? undefined}>
                    {kind && (
                      <span>
                        {kind} <i>{short(column)}</i>
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {done ? (
        <div className={s.sentence} role="status">
          <p>
            You are on the round. We ring at {done}, {stop.district}, on {DAYS[stop.collect]} and
            bring it all back on {DAYS[stop.back]}.
          </p>
          <button type="button" className={s.quiet} onClick={() => setDone(null)}>
            Change it
          </button>
        </div>
      ) : (
        <form className={s.sentence} onSubmit={submit}>
          <p>
            <label htmlFor="dc-street">Ring at</label>{" "}
            <input
              id="dc-street"
              required
              value={street}
              onChange={(event) => setStreet(event.target.value)}
              placeholder="8 Quay Street"
              autoComplete="street-address"
            />{" "}
            <label htmlFor="dc-district">in</label>{" "}
            <select
              id="dc-district"
              value={at}
              onChange={(event) => choose(Number(event.target.value))}
            >
              {ROUND.map((row, index) => (
                <option key={row.district} value={index}>
                  {row.district}
                </option>
              ))}
            </select>{" "}
            on {DAYS[stop.collect]}, and bring it back on {DAYS[stop.back]}.
          </p>
          <button type="submit" className={s.solid}>
            Put me on the round
          </button>
        </form>
      )}
    </section>
  );
}
