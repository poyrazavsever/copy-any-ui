"use client";

import { type FormEvent, useState } from "react";
import { dayAt } from "./duty";
import s from "./pharmacy-duty.module.css";
import { useTime } from "./time";

const PACK = Array.from({ length: 28 }, (_, i) => 28 - i);
const AHEAD = 7;

export function Repeats() {
  const { day } = useTime();
  const [left, setLeft] = useState(12);
  const [phone, setPhone] = useState("");
  const [saved, setSaved] = useState("");
  const wait = Math.max(0, left - AHEAD);
  const orderDay = dayAt(day + wait).name;
  const when =
    wait === 0
      ? "today"
      : wait === 1
        ? "tomorrow"
        : wait < 7
          ? `on ${orderDay}`
          : `in ${wait} days, on a ${orderDay}`;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (phone.trim()) setSaved(when);
  };

  return (
    <section className={s.repeats} id="repeats" aria-labelledby="repeats-title">
      <fieldset className={s.blister}>
        <legend className={s.srOnly}>Tablets left in your pack</legend>
        {PACK.map((n) => (
          <label key={n} data-left={n <= left || undefined}>
            <input
              type="radio"
              name="left"
              value={n}
              checked={n === left}
              aria-label={`${n} left`}
              onChange={() => {
                setLeft(n);
                setSaved("");
              }}
            />
            <span aria-hidden="true">{n}</span>
          </label>
        ))}
      </fieldset>
      <div className={s.repeatText}>
        <h2 id="repeats-title">How many are left in the pack?</h2>
        <p className={s.remind} aria-live="polite">
          <b>{left} left.</b> {wait === 0 ? "Time to order again, " : "We remind you "}
          {when}.
        </p>
        <p>
          Counted at one a day, a week before you run out, because the surgery usually needs a few
          days to answer. You order, we never send anything by ourselves.
        </p>
        {saved ? (
          <div className={s.saved} role="status">
            <p>
              Saved. A text goes to {phone} {saved}.
            </p>
            <button type="button" className={s.quiet} onClick={() => setSaved("")}>
              Stop the reminder
            </button>
          </div>
        ) : (
          <form className={s.remindForm} onSubmit={submit}>
            <label className={s.field}>
              <span>Mobile number</span>
              <input
                type="tel"
                required
                autoComplete="tel"
                pattern="[0-9 +]{7,17}"
                title="Digits and spaces only"
                placeholder="07700 900123"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>
            <button type="submit" className={s.primary}>
              Remind me
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
