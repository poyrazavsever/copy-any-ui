"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./clinic-physio.module.css";
import {
  DIARY,
  PLACES,
  type PlaceId,
  placeOf,
  THERAPISTS,
  TIMES,
  VISITS,
  type VisitKind,
} from "./physio";
import { usePlace } from "./place-context";

type Slot = { day: string; date: string; time: string };

export function Booking() {
  const { place, pick } = usePlace();
  const [kind, setKind] = useState<VisitKind>("first");
  const [slot, setSlot] = useState<(Slot & { with: string }) | null>(null);
  const [asked, setAsked] = useState(false);
  const [booked, setBooked] = useState<string | null>(null);
  const done = useRef<HTMLHeadingElement>(null);

  const { therapist, my } = placeOf(place);
  const who = THERAPISTS[therapist];
  const visit = VISITS[kind];
  // A time belongs to one therapist: when the place moves you to another, the time is let go.
  const chosen = slot?.with === therapist ? slot : null;

  useEffect(() => {
    if (booked === null) return;
    done.current?.focus({ preventScroll: true });
    done.current?.scrollIntoView({ block: "center" });
  }, [booked]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!chosen) {
      setAsked(true);
      return;
    }
    setBooked(String(new FormData(event.currentTarget).get("name")).trim());
  };

  if (booked !== null && chosen) {
    return (
      <section className={s.book} id="book" aria-labelledby="book-title">
        <h2 id="book-title" ref={done} tabIndex={-1}>
          See you on {chosen.day}, {booked}
        </h2>
        <p className={s.sentence}>
          {chosen.date} at {chosen.time}, {visit.minutes} minutes with {who.name} about your {my}. £
          {visit.price}, paid on the day.
        </p>
        <button type="button" className={s.quiet} onClick={() => setBooked(null)}>
          Change the time
        </button>
      </section>
    );
  }

  return (
    <section className={s.book} id="book" aria-labelledby="book-title">
      <h2 id="book-title">Book a time</h2>
      <form onSubmit={submit}>
        <p className={s.sentence}>
          I would like a{" "}
          <select
            aria-label="Type of visit"
            value={kind}
            onChange={(e) => setKind(e.target.value as VisitKind)}
          >
            <option value="first">first visit</option>
            <option value="next">follow-up</option>
          </select>{" "}
          about my{" "}
          <select
            aria-label="Sore place"
            value={place}
            onChange={(e) => pick(e.target.value as PlaceId)}
          >
            {PLACES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.my}
              </option>
            ))}
          </select>
          <span>
            That is {visit.minutes} minutes with {who.name}, £{visit.price}.
          </span>
        </p>

        <div className={s.diary}>
          {DIARY[therapist].map((d) => (
            <fieldset key={d.date}>
              <legend>
                {d.day} <span>{d.date}</span>
              </legend>
              <div>
                {TIMES.map((time) => {
                  const free = d.free.includes(time);
                  return free ? (
                    <label key={time}>
                      <input
                        type="radio"
                        name="slot"
                        checked={chosen?.date === d.date && chosen.time === time}
                        onChange={() => {
                          setSlot({ day: d.day, date: d.date, time, with: therapist });
                          setAsked(false);
                        }}
                      />
                      <span>{time}</span>
                    </label>
                  ) : (
                    <i key={time} aria-hidden="true" />
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>

        <div className={s.send}>
          <label>
            Your name
            <input name="name" autoComplete="name" required pattern=".*\S.*" />
          </label>
          <label>
            Phone
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              pattern="[0-9+ \(\)\-]{7,}"
              title="A phone number with at least seven digits"
            />
          </label>
          <button type="submit" className={s.button}>
            {chosen ? `Book ${chosen.day}, ${chosen.time}` : "Book this visit"}
          </button>
          <p role="status">
            {asked && !chosen
              ? "Pick a time above first."
              : "Your number is only used if we need to move the visit."}
          </p>
        </div>
      </form>
    </section>
  );
}
