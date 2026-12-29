"use client";

import { type FormEvent, useState } from "react";
import { DISTRICTS, dayAt, LEAD_WEEKS, pounds, vanDays, WEEKS, weeksAfter } from "./data";
import { useShop } from "./shop";
import s from "./upholsterer.module.css";

const ROUNDS = DISTRICTS.map((d) => ({ ...d, days: vanDays(d.first) }));

export function Van() {
  const { piece, sum } = useShop();
  const [pick, setPick] = useState({ district: "coldbrook", stamp: ROUNDS[1].days[0].stamp });
  const [booked, setBooked] = useState("");
  const district = ROUNDS.find((r) => r.id === pick.district) ?? ROUNDS[0];
  const out = dayAt(pick.stamp);
  const home = weeksAfter(pick.stamp, LEAD_WEEKS);

  const book = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBooked(String(new FormData(e.currentTarget).get("name")).trim());
  };

  return (
    <section className={s.van} id="van" aria-labelledby="van-title">
      <h2 id="van-title">Seven weeks, van to van</h2>
      <p className={s.vanLead}>
        That is our lead time today, for every piece. Pick a morning in your district and we carry
        the chair out ourselves.
      </p>

      <fieldset className={s.rounds}>
        <legend className={s.hidden}>Collection day</legend>
        {ROUNDS.map((r) => (
          <div key={r.id}>
            <p>
              <b>{r.name}</b>
              <span>{r.near}</span>
            </p>
            <em>{r.days[0].weekday}s</em>
            <ul>
              {r.days.map((d, i) => (
                <li key={d.stamp}>
                  <label>
                    <input
                      type="radio"
                      name="van-day"
                      disabled={i === r.full}
                      checked={pick.stamp === d.stamp && pick.district === r.id}
                      onChange={() => {
                        setPick({ district: r.id, stamp: d.stamp });
                        setBooked("");
                      }}
                      aria-label={`${r.name}, ${d.long}${i === r.full ? ", full" : ""}`}
                    />
                    <span aria-hidden="true">{i === r.full ? "Full" : d.short}</span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </fieldset>

      <ol className={s.weeks}>
        {WEEKS.map((w, i) => (
          <li key={w}>
            <b>{i + 1}</b>
            <span>{w}</span>
            <small>from {weeksAfter(pick.stamp, i).short}</small>
          </li>
        ))}
      </ol>

      <div className={s.booking} aria-live="polite">
        <p className={s.trip}>
          Out of {district.name} on <b>{out.long}</b>, home on <b>{home.long}</b>.
        </p>
        {booked ? (
          <p className={s.done}>
            Thank you, {booked}. The van is yours between 8 and 12. We ring the evening before with
            an hour.
          </p>
        ) : (
          <form onSubmit={book}>
            <label className={s.field}>
              Name
              <input name="name" required autoComplete="name" />
            </label>
            <label className={s.field}>
              Phone
              <input name="phone" type="tel" required autoComplete="tel" />
            </label>
            <button type="submit" className={s.button}>
              Book the van
            </button>
            <p className={s.note}>
              {piece.name}, about {pounds(sum.total)}. Nothing to pay until it is home.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
