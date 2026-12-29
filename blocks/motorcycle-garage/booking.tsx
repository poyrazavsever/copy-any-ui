"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { clock, DAYS, PHONE, pounds, priceOf, readyBy, sum, TIMES } from "./garage";
import { useGarage } from "./garage-context";
import s from "./motorcycle-garage.module.css";

export function Booking() {
  const { jobs, van, setVan } = useGarage();
  const [slot, setSlot] = useState({ day: 1, time: 8 });
  const [sentTo, setSentTo] = useState<string | null>(null);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sentTo !== null) done.current?.focus();
  }, [sentTo]);

  const hours = sum(jobs.map((job) => job.hours));
  const total = sum(jobs.map(priceOf)) + (van?.price ?? 0);
  const day = DAYS[slot.day];
  const when = `${day.day} ${day.date} at ${clock(slot.time)}`;

  return (
    <section className={s.book} id="book" aria-labelledby="book-title">
      <h2 id="book-title">First week of March</h2>
      {sentTo !== null ? (
        <div className={s.booked} ref={done} tabIndex={-1} role="status">
          <p>
            See you {when}, {sentTo}.
          </p>
          <p>
            {jobs.length ? `Ready ${readyBy(slot.day, slot.time, hours)}. ` : ""}
            We ring before we do anything that is not on the list.
          </p>
          <button type="button" onClick={() => setSentTo(null)}>
            Change it
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSentTo(String(new FormData(e.currentTarget).get("name")).trim());
          }}
        >
          <fieldset className={s.slots}>
            <legend>When do you drop it off?</legend>
            {DAYS.map((d, i) => (
              <div key={d.id} className={s.day}>
                <p>
                  <b>{d.day}</b> {d.date}
                </p>
                {TIMES.map((t) => {
                  const free = d.free.includes(t);
                  return (
                    <label key={t}>
                      <input
                        type="radio"
                        name="slot"
                        disabled={!free}
                        checked={slot.day === i && slot.time === t}
                        onChange={() => setSlot({ day: i, time: t })}
                        aria-label={`${d.day} ${d.date}, ${clock(t)}${free ? "" : ", full"}`}
                      />
                      <span>{free ? clock(t) : t < d.close ? "Full" : "Closed"}</span>
                    </label>
                  );
                })}
              </div>
            ))}
          </fieldset>

          <div className={s.sheet}>
            <ul>
              {jobs.map((job) => (
                <li key={job.id}>
                  <span>{job.name}</span>
                  <span>{pounds(priceOf(job))}</span>
                </li>
              ))}
              {!jobs.length && (
                <li>
                  <span>A look over, nothing due</span>
                  <span>£0</span>
                </li>
              )}
              {van && (
                <li>
                  <span>
                    Van, {van.village}
                    {van.back ? ", both ways" : ""}
                    <button type="button" aria-label="Remove the van" onClick={() => setVan(null)}>
                      <X size={18} aria-hidden="true" />
                    </button>
                  </span>
                  <span>{pounds(van.price)}</span>
                </li>
              )}
              <li className={s.sheetTotal}>
                <span>Together</span>
                <span>{pounds(total)}</span>
              </li>
            </ul>
            {jobs.length > 0 && (
              <p aria-live="polite">
                Drop off {day.day} at {clock(slot.time)}. Ready{" "}
                {readyBy(slot.day, slot.time, hours)}.
              </p>
            )}
          </div>

          <div className={s.who}>
            <label>
              <span>Name</span>
              <input name="name" required autoComplete="given-name" />
            </label>
            <label>
              <span>Phone</span>
              <input name="phone" type="tel" required autoComplete="tel" />
            </label>
            <label>
              <span>Which bike</span>
              <input name="bike" required placeholder="Make, model, year" />
            </label>
            <button type="submit">Book {day.day}</button>
          </div>
          <p className={s.bookNote}>Pay when you collect. To move a slot, ring {PHONE}.</p>
        </form>
      )}
    </section>
  );
}
