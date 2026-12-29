"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  COPY_OFF,
  clock,
  DAYS,
  JOBS,
  PARTS,
  type Part,
  SLOTS,
  TAKEN,
  YEARS,
  type Year,
} from "./data";
import s from "./phone-repair.module.css";
import { useShop } from "./state";

export function Booking() {
  const { part, year, quality, price, choose, setYear } = useShop();
  const [slot, setSlot] = useState<{ day: string; at: number } | null>(null);
  const [missing, setMissing] = useState(false);
  /* Kept as it was booked, whatever part is touched afterwards. */
  const [booked, setBooked] = useState<{ part: Part; price: number } | null>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const job = JOBS[booked?.part ?? "screen"];

  useEffect(() => {
    if (!booked) return;
    doneRef.current?.focus({ preventScroll: true });
    doneRef.current?.scrollIntoView({ block: "center" });
  }, [booked]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (slot) setBooked({ part, price });
    else setMissing(true);
  };

  const grade = COPY_OFF[part]
    ? quality === "copy"
      ? "compatible part"
      : "original grade part"
    : null;

  return (
    <section className={s.book} id="book" aria-labelledby="book-title">
      <h2 id="book-title">Book a bench slot</h2>
      <form onSubmit={submit}>
        <fieldset className={s.week} disabled={booked !== null}>
          <legend className={s.hidden}>Day and time</legend>
          {DAYS.map((day) => (
            <div key={day}>
              <p>
                {day.slice(0, 3)}
                <span>{day.slice(3)}</span>
              </p>
              {SLOTS.map((at) => (
                <label key={at} data-taken={TAKEN.has(`${day} ${at}`)}>
                  <input
                    type="radio"
                    name="slot"
                    disabled={TAKEN.has(`${day} ${at}`)}
                    checked={slot?.day === day && slot.at === at}
                    onChange={() => {
                      setSlot({ day, at });
                      setMissing(false);
                    }}
                    aria-label={`${day} ${clock(at)}`}
                  />
                  <span>{clock(at)}</span>
                </label>
              ))}
            </div>
          ))}
        </fieldset>

        {booked && slot ? (
          <div className={s.ticket}>
            <h3 ref={doneRef} tabIndex={-1}>
              The bench is yours, {slot.day} at {clock(slot.at)}.
            </h3>
            <p>
              {job.name}, £{booked.price}.{" "}
              {job.minutes
                ? `Done around ${clock(slot.at + job.minutes)}.`
                : "Ready the next open day."}{" "}
              You pay when it works in your hand
              {job.minutes ? "." : ", or for the cleaning if it does not wake up."}
            </p>
            <button type="button" className={s.submit} onClick={() => setBooked(null)}>
              Change the booking
            </button>
          </div>
        ) : (
          <div className={s.ticket}>
            <label>
              Broken part
              <select value={part} onChange={(e) => choose(e.target.value as Part)}>
                {PARTS.map((p) => (
                  <option key={p} value={p}>
                    {JOBS[p].name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Phone from
              <select value={year} onChange={(e) => setYear(e.target.value as Year)}>
                {YEARS.map((y) => (
                  <option key={y.id} value={y.id}>
                    {y.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Your name
              <input type="text" name="name" autoComplete="name" required />
            </label>
            <label>
              A number that still rings
              <input type="tel" name="tel" autoComplete="tel" required />
            </label>
            <p className={s.total}>
              <b>£{price}</b>
              <span>
                {slot ? `${slot.day} at ${clock(slot.at)}` : "No time picked yet"}
                {grade && `, ${grade}`}
              </span>
            </p>
            <button type="submit" className={s.submit}>
              Book the bench
            </button>
            <p className={s.missing} role="alert">
              {missing && "Pick a day and time first, then book."}
            </p>
          </div>
        )}
      </form>
    </section>
  );
}

/** On phones the price and the booking button stay under the thumb. */
export function Dock() {
  const { part, price } = useShop();
  const [away, setAway] = useState(false);
  useEffect(() => {
    const target = document.getElementById("book");
    if (!target) return;
    const watch = new IntersectionObserver(([entry]) =>
      setAway(entry.isIntersecting || entry.boundingClientRect.top < 0),
    );
    watch.observe(target);
    return () => watch.disconnect();
  }, []);
  return (
    <div className={s.dock} data-away={away}>
      <p>
        {JOBS[part].name} <b>£{price}</b>
      </p>
      <a href="#book">Book</a>
    </div>
  );
}
