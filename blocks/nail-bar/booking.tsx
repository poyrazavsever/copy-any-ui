"use client";

import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useLook } from "./look-context";
import { nailForm, nailPath } from "./nail";
import s from "./nail-bar.module.css";
import { clock, DAYS, type DayId, dayOf, duration, polishOf, quote, slots, TEAM } from "./studio";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function Team() {
  const { set, person, day } = useLook();
  return (
    <section className={s.team} id="team" aria-labelledby="team-title">
      <h2 id="team-title">Who is in, and when</h2>
      <p>Pick a day under a name to see that person's free times. We are closed on Mondays.</p>
      <ul>
        {TEAM.map((t) => (
          <li key={t.id}>
            <h3>{t.name}</h3>
            <p>{t.does}</p>
            <div className={s.week}>
              {DAYS.map((d) =>
                t.days[d.id] ? (
                  <button
                    type="button"
                    key={d.id}
                    aria-pressed={person === t.id && day === d.id}
                    onClick={() => {
                      set({ person: t.id, day: d.id, at: null });
                      document.getElementById("book")?.scrollIntoView();
                    }}
                  >
                    <b>{d.short}</b>
                    <span>
                      {d.open} to {d.close}
                    </span>
                  </button>
                ) : (
                  <span key={d.id}>
                    <b>{d.short}</b>
                    <span>off</span>
                  </span>
                ),
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Booking() {
  const look = useLook();
  const { person, at, set, polish, shape, length, tidy } = look;
  const bill = quote(look);
  const [dates, setDates] = useState<Partial<Record<DayId, Date>>>({});
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<"time" | "name" | "phone" | null>(null);
  const [done, setDone] = useState(false);
  const thanks = useRef<HTMLHeadingElement>(null);

  // The coming six open days, counted from tomorrow. Known only in the browser.
  useEffect(() => {
    const today = new Date();
    setDates(
      Object.fromEntries(
        DAYS.map((d) => {
          const date = new Date(today);
          date.setDate(today.getDate() + ((d.js - today.getDay() + 7) % 7 || 7));
          return [d.id, date];
        }),
      ),
    );
  }, []);
  useEffect(() => {
    if (done) thanks.current?.focus();
  }, [done]);

  const week = useMemo(
    () => [...DAYS].sort((a, b) => Number(dates[a.id] ?? 0) - Number(dates[b.id] ?? 0)),
    [dates],
  );
  const day = look.day ?? week[0].id;
  const free = slots(day, person, bill.minutes);
  const chosen = free.find((f) => f.at === at);
  const who = TEAM.find((t) => t.id === (chosen?.person ?? person));
  const date = dates[day];
  const when = `${dayOf(day).name}${date ? ` ${date.getDate()} ${MONTHS[date.getMonth()]}` : ""}`;
  const elsewhere = TEAM.some((t) => t.id === person && !t.days[day]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const wrong = !chosen
      ? "time"
      : !name.trim()
        ? "name"
        : phone.replace(/\D/g, "").length < 10
          ? "phone"
          : null;
    setError(wrong);
    if (wrong) document.getElementById(`nb-book-${wrong}`)?.focus();
    else setDone(true);
  };

  if (done && chosen)
    return (
      <section className={`${s.book} ${s.booked}`} id="book" aria-labelledby="book-title">
        <h2 id="book-title" ref={thanks} tabIndex={-1}>
          See you {dayOf(day).name}, {name.trim()}
        </h2>
        <p>
          {when} at {clock(chosen.at)} with {who?.name}. {bill.lines.map((l) => l.name).join(", ")}.
          That is £{bill.price} and {duration(bill.minutes)}, paid on the day.
        </p>
        <button type="button" className={s.button} onClick={() => setDone(false)}>
          Change something
        </button>
      </section>
    );

  return (
    <section className={s.book} id="book" aria-labelledby="book-title">
      <h2 id="book-title">Book your ten</h2>
      <form onSubmit={submit} noValidate>
        <fieldset className={s.days}>
          <legend>Day</legend>
          <div>
            {week.map((d) => (
              <label key={d.id}>
                <input
                  type="radio"
                  name="nb-book-day"
                  checked={day === d.id}
                  onChange={() => set({ day: d.id, at: null })}
                />
                <b>{d.short}</b>
                <span>{dates[d.id]?.getDate() ?? "\u00a0"}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className={s.people}>
          <legend>With</legend>
          <div>
            {[{ id: "anyone" as const, name: "Anyone" }, ...TEAM].map((t) => (
              <label key={t.id}>
                <input
                  type="radio"
                  name="nb-book-person"
                  checked={person === t.id}
                  onChange={() => set({ person: t.id, at: null })}
                />
                <span>{t.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className={s.times} id="nb-book-time" tabIndex={-1}>
          <legend>Start</legend>
          {free.length > 0 ? (
            <div>
              {free.map((f) => (
                <label key={f.at}>
                  <input
                    type="radio"
                    name="nb-book-at"
                    checked={at === f.at}
                    onChange={() => {
                      set({ at: f.at });
                      setError(null);
                    }}
                  />
                  <span>{clock(f.at)}</span>
                </label>
              ))}
            </div>
          ) : (
            <p>
              {elsewhere
                ? `${who?.name} is off on ${dayOf(day).name}. Try another day.`
                : `No gap of ${duration(bill.minutes)} left on ${dayOf(day).name}. Try another day or a shorter visit.`}
            </p>
          )}
          {error === "time" && (
            <p role="alert" className={s.error}>
              Choose a start time first.
            </p>
          )}
        </fieldset>
        <div className={s.fields}>
          <label>
            Your name
            <input
              id="nb-book-name"
              autoComplete="given-name"
              value={name}
              aria-invalid={error === "name"}
              onChange={(e) => setName(e.target.value)}
            />
            {error === "name" && (
              <span role="alert" className={s.error}>
                So we know who to call.
              </span>
            )}
          </label>
          <label>
            Phone
            <input
              id="nb-book-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              aria-invalid={error === "phone"}
              onChange={(e) => setPhone(e.target.value)}
            />
            {error === "phone" && (
              <span role="alert" className={s.error}>
                At least ten digits, please.
              </span>
            )}
          </label>
        </div>

        <div className={s.bill}>
          <svg viewBox="-24 -56 248 104" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((n) => (
              <path
                key={n}
                d={nailPath(19, 38, nailForm(19, 38, shape, length))}
                transform={`translate(${n * 50} ${[8, 2, 0, 2, 9][n]})`}
                fill={tidy ? "var(--sec-bg)" : polishOf(polish).hex}
              />
            ))}
          </svg>
          <p aria-live="polite">
            {chosen ? `${when}, ${clock(chosen.at)} with ${who?.name}` : `${when}, choose a time`}
          </p>
          <dl>
            {bill.lines.map((l) => (
              <div key={l.id}>
                <dt>{l.name}</dt>
                <dd>£{l.price}</dd>
              </div>
            ))}
            <div>
              <dt>{duration(bill.minutes)}</dt>
              <dd>£{bill.price}</dd>
            </div>
          </dl>
          <button type="submit" className={s.button}>
            Book it
          </button>
          <small>Pay on the day. Free to move until the evening before.</small>
        </div>
      </form>
    </section>
  );
}

/** Phones only: the price and the way to the booking, always under the thumb. */
export function Dock() {
  const look = useLook();
  const bill = quote(look);
  const [away, setAway] = useState(false);
  useEffect(() => {
    const target = document.getElementById("book");
    if (!target) return;
    const watch = new IntersectionObserver(([e]) =>
      setAway(e.isIntersecting || e.boundingClientRect.top < 0),
    );
    watch.observe(target);
    return () => watch.disconnect();
  }, []);
  return (
    <div className={s.dock} data-away={away} inert={away}>
      <p>
        <strong>£{bill.price}</strong> {duration(bill.minutes)}
      </p>
      <a className={s.button} href="#book">
        Book
      </a>
    </div>
  );
}
