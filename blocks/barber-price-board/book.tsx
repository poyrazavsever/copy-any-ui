"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import s from "./barber-price-board.module.css";
import {
  BARBERS,
  type BarberId,
  clock,
  DAYS,
  type DayId,
  freeTimes,
  isMorning,
  MORNING_OFF,
  MORNINGS,
  worksOn,
} from "./diary";
import { pounds } from "./prices";
import { useShop } from "./shop-context";

function Line({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <div className={s.line} role="radiogroup" aria-labelledby={id}>
      <h3 id={id}>{title}</h3>
      {children}
    </div>
  );
}

/** The next five open days, starting tomorrow. Known only in the browser, so dates arrive after load. */
function useDays() {
  const [days, setDays] = useState(DAYS.map((d) => ({ ...d, date: "" })));
  useEffect(() => {
    const today = new Date();
    const next: typeof days = [];
    for (let i = 1; i <= 7; i++) {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      const day = DAYS.find((d) => d.weekday === date.getDay());
      if (day)
        next.push({
          ...day,
          date: date.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
        });
    }
    setDays(next);
  }, []);
  return days;
}

export function Book() {
  const { chosen, price, minutes, mode, day: wanted, setDay } = useShop();
  const days = useDays();
  const [barber, setBarber] = useState<BarberId | "any">("any");
  const [start, setStart] = useState<number | null>(null);
  const [claims, setClaims] = useState(false);
  const [sent, setSent] = useState<{ title: string; text: string } | null>(null);
  const done = useRef<HTMLHeadingElement>(null);

  const day =
    days.find((d) => d.id === wanted && worksOn(barber, d.id)) ??
    days.find((d) => worksOn(barber, d.id)) ??
    days[0];
  const times = freeTimes(barber, day.id, minutes);
  const slot = times.find((t) => t.start === start);
  const morning = MORNINGS[day.id];
  const offer =
    morning && slot && isMorning(slot.start) && mode !== "child" && chosen.some((x) => x.haircut)
      ? morning
      : undefined;
  const toPay = price - (offer && claims ? MORNING_OFF : 0);
  const when = `${day.name}${day.date && ` ${day.date}`}`;

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const pickDay = (id: DayId) => {
    setDay(id);
    setClaims(false);
  };

  if (sent)
    return (
      <section className={s.book} id="book" aria-labelledby="book-title">
        <h2 id="book-title" ref={done} tabIndex={-1}>
          {sent.title}
        </h2>
        <p className={s.sent}>{sent.text}</p>
        <button type="button" className={s.again} onClick={() => setSent(null)}>
          Change this booking
        </button>
      </section>
    );

  return (
    <section className={s.book} id="book" aria-labelledby="book-title">
      <h2 id="book-title">Pick a chair</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!slot || !chosen.length) return;
          const name = String(new FormData(e.currentTarget).get("name")).trim();
          setSent({
            title: `See you ${day.name} at ${clock(slot.start)}${name && `, ${name}`}`,
            text: `${when} with ${slot.barber}. ${chosen.map((x) => x.name).join(", ")}: ${minutes} minutes, ${pounds(toPay)}, paid in the shop.`,
          });
        }}
      >
        <Line id="book-barber" title="Barber">
          <div className={`${s.choices} ${s.barbers}`}>
            {[{ id: "any" as const, name: "Anyone", works: "First free chair" }, ...BARBERS].map(
              (b) => (
                <label key={b.id}>
                  <input
                    type="radio"
                    name="barber"
                    checked={barber === b.id}
                    onChange={() => setBarber(b.id)}
                  />
                  <span className={s.choice}>
                    <b>{b.name}</b>
                    <small>{b.works}</small>
                  </span>
                </label>
              ),
            )}
          </div>
        </Line>

        <Line id="book-day" title="Day">
          <div className={s.choices}>
            {days.map((d) => (
              <label key={d.id}>
                <input
                  type="radio"
                  name="day"
                  checked={day.id === d.id}
                  disabled={!worksOn(barber, d.id)}
                  onChange={() => pickDay(d.id)}
                />
                <span className={s.choice}>
                  <b>
                    {d.name.slice(0, 3)}
                    <i>{d.name.slice(3)}</i>
                  </b>
                  <small>{worksOn(barber, d.id) ? d.date || "This week" : "Not in"}</small>
                </span>
              </label>
            ))}
          </div>
        </Line>

        <Line id="book-time" title="Time">
          {times.length ? (
            <div className={`${s.choices} ${s.times}`}>
              {times.map((t) => (
                <label key={t.start}>
                  <input
                    type="radio"
                    name="time"
                    required
                    checked={slot?.start === t.start}
                    onChange={() => setStart(t.start)}
                  />
                  <span className={s.choice}>
                    <b>{clock(t.start)}</b>
                  </span>
                </label>
              ))}
            </div>
          ) : (
            <p className={s.full}>
              No gap of {minutes} minutes left on {day.name}. Another day or barber will have one.
            </p>
          )}
        </Line>

        <div className={s.line}>
          <h3>You</h3>
          <div className={s.you}>
            <label>
              <span className={s.field}>Name</span>
              <input name="name" autoComplete="given-name" required maxLength={24} />
            </label>
            <label>
              <span className={s.field}>Phone</span>
              <input name="phone" type="tel" autoComplete="tel" required />
            </label>
          </div>
        </div>

        {offer && (
          <label className={s.claim}>
            <input
              className={s.tick}
              type="checkbox"
              checked={claims}
              onChange={(e) => setClaims(e.target.checked)}
            />
            <span>
              {offer.claim}, take {pounds(MORNING_OFF)} off
            </span>
          </label>
        )}

        <div className={s.sum}>
          <p aria-live="polite">
            <b>{chosen.length ? `${pounds(toPay)}, ${minutes} min` : "Nothing on your list yet"}</b>
            <span>
              {chosen.length
                ? slot
                  ? `${when} at ${clock(slot.start)} with ${slot.barber}`
                  : `${when}, now choose a time`
                : "Tap what you need on the board, the times follow"}
            </span>
          </p>
          {chosen.length ? (
            <button type="submit" className={s.go} disabled={!times.length}>
              Book this chair
            </button>
          ) : (
            <a className={s.go} href="#board">
              To the board
            </a>
          )}
        </div>
      </form>
    </section>
  );
}

/** Jumps from the cheaper mornings straight to that day in the booking. */
export function MorningLink({ day, children }: { day: DayId; children: ReactNode }) {
  const { setDay } = useShop();
  return (
    <button
      type="button"
      className={s.jump}
      onClick={() => {
        setDay(day);
        document.getElementById("book")?.scrollIntoView();
      }}
    >
      {children}
    </button>
  );
}
