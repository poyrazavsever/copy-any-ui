"use client";

import { ArrowRight, Minus, Plus } from "lucide-react";
import { type FormEvent, useState } from "react";
import { usePlan } from "./plan-context";
import s from "./travel.module.css";
import { pounds, trip, trips } from "./trips";

const months = ["April", "May", "June", "September"];

export function Plan() {
  const { id, choose } = usePlan();
  const [month, setMonth] = useState("May");
  const [seats, setSeats] = useState(2);
  const [sent, setSent] = useState(false);
  const t = trip(id);
  const total = t.price * seats;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <section className={s.plan} id="plan" aria-labelledby="plan-title">
      {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
      <img
        key={id}
        src={`/blocks/travel/${id}.webp`}
        alt=""
        width={t.size[0]}
        height={t.size[1]}
        loading="lazy"
      />
      <h2 id="plan-title">
        The van leaves
        <br />
        on a Monday
      </h2>
      {sent ? (
        <div className={s.card} role="status">
          <h3>Seats held</h3>
          <p>
            {seats} on {t.name} in {month}. We keep them for three days and write tomorrow with the
            packing list. Nothing to pay until you say yes.
          </p>
          <button type="button" className={s.outline} onClick={() => setSent(false)}>
            Change something
          </button>
        </div>
      ) : (
        <form className={s.card} onSubmit={submit}>
          <label>
            Trip
            <select value={id} onChange={(e) => choose(e.target.value)}>
              {trips.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}, {x.days} days
                </option>
              ))}
            </select>
          </label>
          <fieldset className={s.months}>
            <legend>Month</legend>
            {months.map((m) => (
              <label key={m}>
                <input
                  type="radio"
                  name="month"
                  checked={m === month}
                  onChange={() => setMonth(m)}
                />
                {m}
              </label>
            ))}
          </fieldset>
          <div className={s.seats}>
            <span id="seats-label">Seats, of eight</span>
            <button
              type="button"
              aria-label="One seat fewer"
              disabled={seats === 1}
              onClick={() => setSeats(seats - 1)}
            >
              <Minus aria-hidden />
            </button>
            <output aria-labelledby="seats-label">{seats}</output>
            <button
              type="button"
              aria-label="One seat more"
              disabled={seats === 8}
              onClick={() => setSeats(seats + 1)}
            >
              <Plus aria-hidden />
            </button>
          </div>
          <label>
            Email
            <input type="email" required autoComplete="email" />
          </label>
          <button type="submit" className={s.button}>
            Hold {seats === 1 ? "one seat" : `${seats} seats`}, {pounds(total)}
            <ArrowRight aria-hidden />
          </button>
        </form>
      )}
    </section>
  );
}
