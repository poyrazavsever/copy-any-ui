"use client";

import { type CSSProperties, useState } from "react";
import s from "./kindergarten.module.css";

/* Pounds for half a day. Lunch comes with every morning. A year has 46 open weeks. */
const PRICES = {
  nest: { morning: 31, afternoon: 27 },
  big: { morning: 26, afternoon: 23 },
};
const LEAST = 4;
const WEEKS = 46;
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const halves = [
  { id: "morning", name: "Morning", hours: "7:30 to 12:30" },
  { id: "afternoon", name: "Afternoon", hours: "12:30 to 17:00" },
] as const;
const pounds = (n: number) => `£${n.toFixed(Number.isInteger(n) ? 0 : 2)}`;

export function Fees() {
  const [age, setAge] = useState<keyof typeof PRICES>("big");
  // What stands on each day, from the floor up: 0 is the morning, 1 the afternoon.
  const [week, setWeek] = useState<number[][]>([[0, 1], [0, 1], [0], [], [0, 1]]);
  const [second, setSecond] = useState(false);
  const count = week.flat().length;
  const mornings = week.filter((d) => d.includes(0)).length;
  const plain = mornings * PRICES[age].morning + (count - mornings) * PRICES[age].afternoon;
  const total = second ? Math.round(plain * 90) / 100 : plain;
  const month = Math.round((total * WEEKS) / 12);

  const flip = (day: number, half: number) =>
    setWeek((w) =>
      w.map((d, i) =>
        i !== day ? d : d.includes(half) ? d.filter((one) => one !== half) : [...d, half],
      ),
    );
  /** A brick that is taken out leaves its empty place on top of the pile. */
  const level = (day: number[], half: number) =>
    day.includes(half) ? day.indexOf(half) : day.length || half;

  return (
    <section className={s.fees} id="fees" aria-labelledby="fees-title">
      <h2 id="fees-title">Stack up your week</h2>

      <div className={s.week}>
        {week.map((day, i) => (
          // biome-ignore lint/a11y/useSemanticElements: two switches for one day
          <div key={days[i]} role="group" aria-label={days[i]} className={s.column}>
            <div className={s.pile}>
              {halves.map((half, j) => (
                <button
                  key={half.id}
                  type="button"
                  aria-pressed={day.includes(j)}
                  aria-label={`${half.name}, ${half.hours}`}
                  style={{ "--level": level(day, j) } as CSSProperties}
                  onClick={() => flip(i, j)}
                >
                  {/* biome-ignore lint/performance/noImgElement: plain local webp */}
                  <img
                    src={
                      half.id === "morning"
                        ? "/blocks/kindergarten/brick-red.webp"
                        : "/blocks/kindergarten/brick-blue.webp"
                    }
                    alt=""
                    width={480}
                    height={270}
                  />
                  <span aria-hidden="true">{half.name}</span>
                </button>
              ))}
            </div>
            <span className={s.dayName} aria-hidden="true">
              {days[i].slice(0, 3)}
              <i>{days[i].slice(3)}</i>
            </span>
          </div>
        ))}
      </div>

      <div className={s.bill}>
        <fieldset className={s.switch}>
          <legend className={s.srOnly}>Age</legend>
          {(
            [
              ["nest", "1 and 2"],
              ["big", "3 to 6"],
            ] as const
          ).map(([id, name]) => (
            <label key={id}>
              <input
                type="radio"
                name="plank-age"
                checked={age === id}
                onChange={() => setAge(id)}
              />
              <span>{name}</span>
            </label>
          ))}
        </fieldset>
        <p className={s.key}>
          <span style={{ "--dot": "var(--page-red)" } as CSSProperties}>
            Morning with lunch, {pounds(PRICES[age].morning)}
          </span>
          <span style={{ "--dot": "var(--page-blue)" } as CSSProperties}>
            Afternoon, {pounds(PRICES[age].afternoon)}
          </span>
        </p>
        <label className={s.tick}>
          <input type="checkbox" checked={second} onChange={(e) => setSecond(e.target.checked)} />
          <span aria-hidden="true" />A brother or sister is here already, 10% off
        </label>
        <div className={s.sum} aria-live="polite">
          <p>
            <b>{pounds(month)}</b> a month
          </p>
          <p>
            {count < LEAST
              ? `Four half days are the least we do. Add ${LEAST - count} more.`
              : `${count} half days, ${pounds(total)} a week. We are open ${WEEKS} weeks and spread them over twelve months.`}
          </p>
        </div>
      </div>
    </section>
  );
}
