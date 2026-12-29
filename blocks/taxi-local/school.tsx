"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { money, TARIFF } from "./fleet";
import s from "./taxi-local.module.css";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const TRIPS = [
  { id: "in", name: "There", time: "8:15" },
  { id: "out", name: "Home", time: "15:20" },
];

export function School() {
  const [rides, setRides] = useState(
    () => new Set(DAYS.flatMap((d) => (d === "Friday" ? [`${d}-in`] : [`${d}-in`, `${d}-out`]))),
  );
  const [sent, setSent] = useState(false);
  const toggle = (key: string) => {
    setSent(false);
    setRides((old) => {
      const next = new Set(old);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  };
  const n = rides.size;

  return (
    <section className={s.school} id="school" aria-labelledby="school-title">
      <div className={s.schoolText}>
        <h2 id="school-title">Gethin takes them, Aroha brings them home</h2>
        <p>
          The same two drivers all term. They wait until the school door opens, and in the afternoon
          they stand at the gate, not in the car park. Every driver has an enhanced DBS check.
        </p>
      </div>
      <div className={s.week}>
        <table>
          <caption className={s.srOnly}>Choose the school rides you need</caption>
          <thead>
            <tr>
              <td />
              {DAYS.map((d) => (
                <th key={d} scope="col">
                  <abbr title={d}>{d.slice(0, 3)}</abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TRIPS.map((t) => (
              <tr key={t.id}>
                <th scope="row">
                  {t.name}
                  <span>{t.time}</span>
                </th>
                {DAYS.map((d) => {
                  const key = `${d}-${t.id}`;
                  return (
                    <td key={key}>
                      <button
                        type="button"
                        aria-pressed={rides.has(key)}
                        aria-label={`${d}, ${t.name.toLowerCase()} at ${t.time}`}
                        onClick={() => toggle(key)}
                      >
                        <Check size={26} strokeWidth={3} aria-hidden="true" />
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <div className={s.weekSum}>
          <p aria-live="polite">
            <b>{`${money(n * TARIFF.school)} a week`}</b>
            {`${n} ${n === 1 ? "ride" : "rides"} at ${money(TARIFF.school)}. Brothers and sisters to the same gate ride free.`}
          </p>
          {sent ? (
            <p className={s.thanks} role="status">
              Thank you. We ring you today to meet the drivers.
            </p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
            >
              <label className={s.field}>
                <span>A parent’s phone</span>
                <input
                  type="tel"
                  name="parent"
                  required
                  autoComplete="tel"
                  pattern="[0-9 +()]{7,}"
                />
              </label>
              <button type="submit" className={s.dark} disabled={n === 0}>
                Ask for a seat
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
