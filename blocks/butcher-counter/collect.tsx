"use client";

import { X } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./butcher-counter.module.css";
import { hourText, useOrder } from "./order";
import { clock, DAYS, OPEN, pounds, weight } from "./shop";

type Done = { name: string; when: string; total: number };

export function Collect() {
  const { lines, total, drop, clear, days, day, hours, hour, setDay, setHour } = useOrder();
  const [done, setDone] = useState<Done | null>(null);
  const thanks = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (done) thanks.current?.focus();
  }, [done]);

  const has = (kind: string) => lines.some((l) => l.kind === kind);
  const why = has("roast")
    ? "Roasts are tied on Thursday, so the whole order is ready from Friday."
    : has("sausage")
      ? "Sausages are made on Thursday, ready from 12:00."
      : "";

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!lines.length) return;
    const name = String(new FormData(e.currentTarget).get("name")).trim();
    setDone({ name, when: `${day.long}, ${hourText(hour)}`, total });
    clear();
  };

  if (done) {
    return (
      <section className={s.order} id="order" aria-labelledby="order-title">
        <div className={s.done}>
          <h2 id="order-title" ref={thanks} tabIndex={-1}>
            Thank you, {done.name}. It will be wrapped and waiting.
          </h2>
          <p>
            {done.when}, at 14 Tanner Row. About {pounds(done.total)}, paid at the counter.
          </p>
          <button type="button" className={s.main} onClick={() => setDone(null)}>
            Start another order
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className={s.order} id="order" aria-labelledby="order-title">
      <div className={s.list}>
        <h2 id="order-title">Your order</h2>
        {lines.length ? (
          <ul>
            {lines.map((l) => (
              <li key={l.key}>
                <h3>{l.name}</h3>
                <p>
                  {l.detail}, {weight(l.grams)}
                </p>
                <b>{pounds(l.pence)}</b>
                <button type="button" aria-label={`Remove ${l.name}`} onClick={() => drop(l.key)}>
                  <X size={20} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className={s.empty}>
            Nothing on it yet. <a href="#top">Pick something from the counter</a>, a roast or a
            string of sausages.
          </p>
        )}
        <p className={s.total}>
          <span>Together, about</span> <b>{pounds(total)}</b>
        </p>
        <p className={s.small}>
          A knife is not a machine. We weigh everything again when you collect, and you pay that
          weight.
        </p>
      </div>

      <form className={s.form} onSubmit={send}>
        <fieldset>
          <legend>Collect on</legend>
          <div className={s.days}>
            {days.map((d) => {
              const open = OPEN[d.weekday];
              return (
                <label key={d.key}>
                  <input
                    type="radio"
                    name="day"
                    value={d.key}
                    checked={d.key === day.key}
                    onChange={() => setDay(d.key)}
                    aria-label={d.long}
                  />
                  <span>
                    <span>{DAYS[d.weekday].slice(0, 3)}</span>
                    <b>{d.date ?? "\u00a0"}</b>
                    <span>{open ? `to ${clock(open[1])}` : ""}</span>
                  </span>
                </label>
              );
            })}
          </div>
          <p className={s.why} role="status">
            {why}
          </p>
        </fieldset>
        <fieldset>
          <legend>At</legend>
          <div className={s.hourPick}>
            {hours.map((h) => (
              <label key={h}>
                <input
                  type="radio"
                  name="hour"
                  value={h}
                  checked={h === hour}
                  onChange={() => setHour(h)}
                  aria-label={hourText(h)}
                />
                <span>{clock(h)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={s.who}>
          <label>
            Name
            <input name="name" autoComplete="name" required pattern=".*\S.*" maxLength={40} />
          </label>
          <label>
            Phone
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              pattern="[0-9 +\(\)]{7,20}"
              title="Digits and spaces, at least seven"
            />
          </label>
        </div>
        <button type="submit" className={s.main} disabled={!lines.length}>
          {lines.length ? `Order for ${day.long}, ${clock(hour)}` : "Add something first"}
        </button>
      </form>
    </section>
  );
}
