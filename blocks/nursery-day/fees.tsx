"use client";

import { MIN_DAYS, monthly, OPEN_WEEKS, pounds, ROOMS, roomOf, WEEK } from "./data";
import s from "./nursery-day.module.css";
import { usePlan } from "./shell";

const COUNTS = [2, 3, 4, 5];

export function Fees() {
  const { room, days, setRoom, toggleDay } = usePlan();
  const picked = roomOf(room);

  return (
    <section className={s.fees} id="fees" aria-labelledby="nd-fees">
      <h2 id="nd-fees">Hang up the days you need</h2>

      <fieldset className={s.week}>
        <legend className={s.srOnly}>Days of the week</legend>
        {WEEK.map((day, i) => (
          <button
            key={day}
            type="button"
            aria-pressed={days.includes(i)}
            aria-label={day}
            onClick={() => toggleDay(i)}
          >
            <span>
              {day.slice(0, 3)}
              <span>{day.slice(3)}</span>
            </span>
            <i className={s.knob} />
            <svg viewBox="0 0 200 244" aria-hidden="true">
              <use href="#nd-coat" />
            </svg>
          </button>
        ))}
      </fieldset>

      <div className={s.bill}>
        <fieldset className={s.ages}>
          <legend>How old is your child?</legend>
          {ROOMS.map((r) => (
            <label key={r.id}>
              <input
                type="radio"
                name="nd-age"
                checked={room === r.id}
                onChange={() => setRoom(r.id)}
              />
              <span>{r.age}</span>
            </label>
          ))}
        </fieldset>
        <div className={s.total} aria-live="polite">
          {days.length >= MIN_DAYS ? (
            <>
              <p>
                <strong>{pounds(monthly(picked.day, days.length))}</strong> a month
              </p>
              <p>
                {days.length} days at {pounds(picked.day)} is {pounds(picked.day * days.length)} a
                week. We open {OPEN_WEEKS} weeks and spread the year over twelve equal bills.
              </p>
            </>
          ) : (
            <>
              <p>
                <strong>Two days</strong> or more
              </p>
              <p>One day a week is hard to get used to, so two is where we start. Pick another.</p>
            </>
          )}
        </div>
      </div>

      <table className={s.prices}>
        <caption className={s.srOnly}>Monthly fee by age and days a week</caption>
        <thead>
          <tr>
            <th scope="col">Days a week</th>
            {COUNTS.map((n) => (
              <th scope="col" key={n}>
                {n}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROOMS.map((r) => (
            <tr key={r.id}>
              <th scope="row">{r.age}</th>
              {COUNTS.map((n) => (
                <td key={n} data-on={r.id === room && n === days.length}>
                  {pounds(monthly(r.day, n))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={s.small}>
        Prices are for a month. Meals, nappies and sun cream are included. If you have funded
        childcare hours we take them off the bill; bring your code and we work it out together.
      </p>
    </section>
  );
}
