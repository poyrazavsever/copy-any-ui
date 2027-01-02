"use client";

import { Check, Minus, Plus } from "lucide-react";
import { type FormEvent, useState } from "react";
import {
  type Bed,
  dayDate,
  dayLabel,
  dayName,
  MAX_NIGHTS,
  nightly,
  PLANS,
  pounds,
  WEEK,
} from "./hostel";
import { useStay } from "./stay";
import s from "./town-hostel.module.css";

const LEVEL = { upper: "Upper", lower: "Lower", single: "Bed" };

function bedTitle(bed: Bed, whole?: boolean) {
  if (whole) return "The twin, both beds";
  return `Bed ${bed.id}, ${bed.level}${bed.window ? ", by the window" : ""}`;
}

function RoomPlan() {
  const { plan, bed, setBed } = useStay();
  return (
    <div className={s.plan} data-plan={plan.id}>
      <p className={s.outside}>{plan.outside}</p>
      <div className={s.walls}>
        <span className={s.pane} aria-hidden="true" />
        <span className={s.pane} aria-hidden="true" />
        {plan.frames.map((frame) => (
          <div key={`${plan.id}-${frame.place}`} className={s.frame} data-place={frame.place}>
            {frame.beds.map((item) => {
              const on = plan.whole || item.id === bed.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={s.bed}
                  disabled={item.taken}
                  aria-pressed={on}
                  aria-label={
                    item.taken
                      ? `Bed ${item.id}, ${item.level}, taken`
                      : `${bedTitle(item, plan.whole)}, from ${pounds(nightly(plan, item))} a night`
                  }
                  onClick={() => setBed(item)}
                >
                  <span className={s.pillow}>{item.id}</span>
                  <span className={s.cover}>
                    <b>{LEVEL[item.level]}</b>
                    <span>
                      {item.taken ? "Taken" : plan.whole ? "Yours" : pounds(nightly(plan, item))}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        ))}
        {plan.whole ? <span className={s.shower}>Shower</span> : null}
        {plan.id !== "eight" ? (
          <span className={s.table} aria-hidden="true">
            <i />
            <i />
          </span>
        ) : null}
        <span className={s.door}>Door</span>
      </div>
    </div>
  );
}

export function Bunks() {
  const stay = useStay();
  const { plan, bed, arrive, nights, sums } = stay;
  const [held, setHeld] = useState<string | null>(null);
  const key = [plan.id, bed.id, arrive, nights, sums.total].join("-");

  const hold = (event: FormEvent) => {
    event.preventDefault();
    setHeld(key);
  };

  return (
    <section className={s.bunks} id="bunks" aria-labelledby="bunks-title">
      <header>
        <h2 id="bunks-title">Pick the exact bed</h2>
        <fieldset className={s.switch}>
          <legend>Kind of room</legend>
          {PLANS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === plan.id}
              onClick={() => stay.setPlan(item.id)}
            >
              {item.name}
            </button>
          ))}
        </fieldset>
      </header>

      <RoomPlan />

      <form className={s.bill} onSubmit={hold}>
        <fieldset className={s.days}>
          <legend>Arrive in the week of 3 May</legend>
          {WEEK.map((day) => (
            <label key={day}>
              <input
                type="radio"
                name="arrive"
                checked={day === arrive}
                onChange={() => stay.setArrive(day)}
              />
              <span>
                {dayName(day)}
                <b>{dayDate(day)}</b>
              </span>
            </label>
          ))}
        </fieldset>

        <div className={s.nights}>
          <span id="nights-label">Nights</span>
          <button
            type="button"
            aria-label="One night less"
            disabled={nights === 1}
            onClick={() => stay.setNights(nights - 1)}
          >
            <Minus aria-hidden="true" size={20} />
          </button>
          <output aria-labelledby="nights-label">{nights}</output>
          <button
            type="button"
            aria-label="One night more"
            disabled={nights === MAX_NIGHTS}
            onClick={() => stay.setNights(nights + 1)}
          >
            <Plus aria-hidden="true" size={20} />
          </button>
        </div>

        <div className={s.sum}>
          <p className={s.chosen}>{bedTitle(bed, plan.whole)}</p>
          <p className={s.when}>
            {dayLabel(arrive)} to {dayLabel(arrive + nights)}
          </p>
          <dl>
            {sums.quietNights ? (
              <div>
                <dt>
                  {sums.quietNights} × {pounds(sums.quiet)}, Sunday to Thursday
                </dt>
                <dd>{pounds(sums.quietNights * sums.quiet)}</dd>
              </div>
            ) : null}
            {sums.busyNights ? (
              <div>
                <dt>
                  {sums.busyNights} × {pounds(sums.busy)}, Friday and Saturday
                </dt>
                <dd>{pounds(sums.busyNights * sums.busy)}</dd>
              </div>
            ) : null}
            {sums.added.map((item) => (
              <div key={item.id}>
                <dt>{item.times > 1 ? `${item.name}, ${item.times} times` : item.name}</dt>
                <dd>{pounds(item.sum)}</dd>
              </div>
            ))}
            <div className={s.total}>
              <dt>{plan.whole ? "Total for two" : "Total"}</dt>
              <dd>{pounds(sums.total)}</dd>
            </div>
          </dl>
        </div>

        {held === key ? (
          <p className={s.done} role="status">
            <Check aria-hidden="true" size={22} />
            Held until nine tonight. Look for our email and pay when you arrive.
          </p>
        ) : (
          <div className={s.hold}>
            <label htmlFor="hold-mail">Your email</label>
            <input
              id="hold-mail"
              type="email"
              required
              autoComplete="email"
              placeholder="name@mail.example"
            />
            <button type="submit" className={s.solid}>
              Hold {plan.whole ? "the room" : "this bed"}
            </button>
          </div>
        )}
      </form>
    </section>
  );
}

/** On small screens the running total stays within reach of the thumb. */
export function StayBar() {
  const { sums, nights } = useStay();
  return (
    <div className={s.bar}>
      <a href="#bunks">
        <b>{pounds(sums.total)}</b> for {nights} {nights === 1 ? "night" : "nights"}
        <span>Your bed</span>
      </a>
    </div>
  );
}
