"use client";

import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import s from "./burger-van.module.css";
import { GUESTS, PARTY, pounds } from "./data";

export function Party() {
  const [guests, setGuests] = useState(GUESTS.start);
  const [food, setFood] = useState("chips");
  const [sent, setSent] = useState("");
  const thanks = useRef<HTMLParagraphElement>(null);
  const pick = PARTY.find((p) => p.id === food) ?? PARTY[0];
  const head = pick?.pounds ?? 0;

  useEffect(() => {
    if (sent) thanks.current?.focus();
  }, [sent]);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(String(new FormData(e.currentTarget).get("email") ?? ""));
  };

  return (
    <section className={s.party} id="party" aria-labelledby="party-title">
      <h2 id="party-title">Rent the whole van</h2>
      <p className={s.sum} aria-live="polite">
        <span>
          {guests} guests at {pounds(head)} a head
        </span>{" "}
        <b>{pounds(guests * head)}</b>
      </p>

      <form onSubmit={send}>
        <label className={s.slider}>
          <span>Guests</span>
          <input
            type="range"
            min={GUESTS.min}
            max={GUESTS.max}
            step={GUESTS.step}
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            style={
              {
                "--at": (guests - GUESTS.min) / (GUESTS.max - GUESTS.min),
              } as CSSProperties
            }
          />
          <span className={s.ends} aria-hidden="true">
            <i>{GUESTS.min}</i>
            <i>{GUESTS.max}</i>
          </span>
        </label>

        <fieldset className={s.foods}>
          <legend>What they eat</legend>
          {PARTY.map((p) => (
            <label key={p.id}>
              <input
                type="radio"
                name="food"
                value={p.id}
                checked={food === p.id}
                onChange={() => setFood(p.id)}
              />
              <span>
                <b>{p.name}</b>
                {p.what}
              </span>
              <strong>{pounds(p.pounds)}</strong>
            </label>
          ))}
        </fieldset>

        {sent ? (
          <p className={s.sent} ref={thanks} tabIndex={-1}>
            <b>Got it.</b> We check the diary and write to {sent} within two days. Nothing is booked
            or paid until you say yes.
          </p>
        ) : (
          <div className={s.ask}>
            <label className={s.field}>
              <span>Date of the party</span>
              <input type="date" name="date" required />
            </label>
            <label className={s.field}>
              <span>Email</span>
              <input type="email" name="email" autoComplete="email" required />
            </label>
            <button type="submit" className={s.solid}>
              Ask for the date
            </button>
          </div>
        )}
      </form>
      <p className={s.small}>
        The price covers three hours at the hatch, two cooks, napkins and taking our rubbish home.
        Up to 15 miles from Stavering. Mondays and late evenings are easiest.
      </p>
    </section>
  );
}
