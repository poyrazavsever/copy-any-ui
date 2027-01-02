"use client";

import { Check } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { DAYS, dayName, priceOf, slotsFor, VISITS, visitOf } from "./clinic";
import s from "./eye-clinic.module.css";
import { useVisit } from "./state";

export function Booking() {
  const { visit: id, setVisit } = useVisit();
  const [picked, setPicked] = useState<string | null>(null);
  const [asked, setAsked] = useState(false);
  const [booked, setBooked] = useState<string | null>(null);
  const done = useRef<HTMLDivElement>(null);

  const visit = visitOf(id);
  const slots = slotsFor(id);
  const slot = slots.find((entry) => entry.key === picked) ?? null;
  const cost = visit.price === 0 ? "nothing to pay" : `£${visit.price}, paid on the day`;

  useEffect(() => {
    if (booked) done.current?.focus();
  }, [booked]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!slot) {
      setAsked(true);
      return;
    }
    const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
    setBooked(name.split(/\s+/)[0] || "you");
  };

  if (booked && slot) {
    return (
      <div ref={done} className={s.booked} tabIndex={-1} role="status">
        <Check aria-hidden="true" size={44} strokeWidth={2.5} />
        <p className={s.sentence}>
          See you on {dayName(slot.day)} at {slot.time}, {booked}.
        </p>
        <p>
          {visit.name} with {slot.person.name}, {visit.minutes} minutes, {cost}. This is a demo, so
          no message was sent and no time is held.
        </p>
        <button
          type="button"
          className={s.plain}
          onClick={() => {
            setBooked(null);
            setPicked(null);
          }}
        >
          Book another visit
        </button>
      </div>
    );
  }

  return (
    <form className={s.booking} onSubmit={submit}>
      <fieldset className={s.kinds}>
        <legend>What for?</legend>
        {VISITS.map((entry) => (
          <label key={entry.id}>
            <input
              type="radio"
              name="visit"
              value={entry.id}
              checked={entry.id === id}
              onChange={() => {
                setVisit(entry.id);
                setPicked(null);
              }}
            />
            <span>{entry.name}</span>
            <b>{priceOf(entry.price)}</b>
          </label>
        ))}
      </fieldset>

      <fieldset className={s.times}>
        <legend>Free times, 10 to 15 May</legend>
        {DAYS.map((day) => {
          const free = slots.filter((entry) => entry.day === day.id);
          return (
            <div key={day.id} className={s.day}>
              <p>
                <b>{day.short}</b> {day.id}
              </p>
              <div>
                {free.map((entry) => (
                  <label key={entry.key}>
                    <input
                      type="radio"
                      name="time"
                      aria-label={`${dayName(entry.day)}, ${entry.time}, with ${entry.person.name}`}
                      checked={entry.key === picked}
                      onChange={() => {
                        setPicked(entry.key);
                        setAsked(false);
                      }}
                    />
                    <span>{entry.time}</span>
                  </label>
                ))}
                {free.length === 0 && <span className={s.full}>None</span>}
              </div>
            </div>
          );
        })}
      </fieldset>

      <div className={s.confirm}>
        <p className={s.sentence} aria-live="polite">
          {slot
            ? `${visit.spoken} on ${dayName(slot.day)} at ${slot.time} with ${slot.person.name}.`
            : asked
              ? "Please pick a time first."
              : `${visit.spoken}. Pick a time that suits you.`}
        </p>
        <p>
          {visit.minutes} minutes, {cost}.
        </p>
        <div className={s.fields}>
          <label>
            Your name
            <input name="name" autoComplete="name" required />
          </label>
          <label>
            Phone number
            <input name="phone" type="tel" autoComplete="tel" required pattern="[0-9 +]{7,}" />
          </label>
          <button type="submit" className={s.button}>
            Book this visit
          </button>
        </div>
      </div>
    </form>
  );
}
