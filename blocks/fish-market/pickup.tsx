"use client";

import { X } from "lucide-react";
import { type FormEvent, useState } from "react";
import { FishArt } from "./art";
import s from "./fish-market.module.css";
import { type Line, lineCost, useParcel } from "./parcel";
import { byId, PICKUP, pounds, slots, weight } from "./shop";

const describe = (l: Line) =>
  `${byId(l.id).cuts[l.cut].name}, for ${l.people}, ${weight(byId(l.id).grams * l.people)}`;

export function Pickup() {
  const { now, lines, add, remove, total } = useParcel();
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState("");
  const [name, setName] = useState("");
  const [sent, setSent] = useState(false);
  const when = PICKUP[day];
  const times = slots(when.from, when.to);
  const time = times.includes(slot) ? slot : times[Math.min(2, times.length - 1)];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (lines.length) setSent(true);
  };

  return (
    <section className={s.pickup} id="parcel" aria-labelledby="parcel-title">
      <div className={s.lines}>
        <h2 id="parcel-title">Your parcel</h2>
        {lines.length ? (
          <ul>
            {lines.map((l) => (
              <li key={`${l.id}-${l.cut}`}>
                <FishArt id={l.id} />
                <p>
                  <b>{byId(l.id).name}</b>
                  {describe(l)}
                </p>
                <span className={s.sum}>{pounds(lineCost(l))}</span>
                {!sent && (
                  <button
                    type="button"
                    aria-label={`Remove ${byId(l.id).name}, ${byId(l.id).cuts[l.cut].name}`}
                    onClick={() => remove(l)}
                  >
                    <X size={20} aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className={s.waiting}>
            <p>Nothing wrapped yet. This one is still on the paper:</p>
            <div>
              <FishArt id={now.id} />
              <p>
                <b>{byId(now.id).name}</b>
                {describe(now)}
              </p>
              <button type="button" onClick={() => add(now)}>
                Add for {pounds(lineCost(now))}
              </button>
            </div>
          </div>
        )}
        <p className={s.total}>
          <span>Pay at the counter</span>
          <b>{pounds(total)}</b>
        </p>
        <p className={s.note}>
          Fish does not come in round numbers. We weigh yours whole and you pay for what it weighs.
        </p>
      </div>

      {sent ? (
        <div className={s.done} role="status">
          <h3>Thank you{name.trim() ? `, ${name.trim()}` : ""}.</h3>
          <p>
            We keep {pounds(total)} of fish on ice for you, {when.date} October, {time}. Come to the
            blue door at 3 Slipway Hill.
          </p>
          <button type="button" onClick={() => setSent(false)}>
            Change something
          </button>
        </div>
      ) : (
        <form className={s.form} onSubmit={submit}>
          <fieldset>
            <legend>Pick it up</legend>
            <div className={s.days}>
              {PICKUP.map((p, i) => (
                <label key={p.day}>
                  <input
                    type="radio"
                    name="fm-day"
                    checked={i === day}
                    onChange={() => setDay(i)}
                  />
                  <span>
                    <b>{p.day}</b>
                    {p.day === "Saturday" ? "17 October" : p.date}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className={s.input}>
            Between
            <select value={time} onChange={(e) => setSlot(e.target.value)}>
              {times.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className={s.input}>
            Name
            <input
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className={s.input}>
            Phone
            <input required type="tel" autoComplete="tel" />
          </label>
          <button type="submit" className={s.send} disabled={!lines.length}>
            {lines.length ? `Order for ${pounds(total)}` : "Add a fish first"}
          </button>
        </form>
      )}
    </section>
  );
}
