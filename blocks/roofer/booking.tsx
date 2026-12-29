"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { PLACES, type PlaceId, placeOf } from "./data";
import { useRoof } from "./roof-context";
import s from "./roofer.module.css";

const DAYS = ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const TIMES = ["8 to 12", "1 to 5"];
const TAKEN = ["Tuesday 8 to 12", "Wednesday 1 to 5", "Saturday 1 to 5"];

export function Booking() {
  const { about, setAbout } = useRoof();
  const [slot, setSlot] = useState("Wednesday 8 to 12");
  const [sent, setSent] = useState("");
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(String(new FormData(e.currentTarget).get("name") ?? "").trim() || "you");
  };

  return (
    <section className={s.booking} id="inspection" aria-labelledby="booking-title">
      <div className={s.bookingText}>
        <h2 id="booking-title">Have someone look at it</h2>
        <p>
          Solveig or Anselm comes with a ladder and a camera, about forty minutes. You get photos
          and a written price the same evening.
        </p>
        <p>
          <b>£75, and it comes off the bill if we do the work.</b>
        </p>
      </div>
      {sent ? (
        <div className={s.sent} ref={done} tabIndex={-1} role="status">
          <h3>{slot.replace(" ", ", ")}</h3>
          <p>
            Booked for {sent}
            {about ? `, to look at the ${placeOf(about).name.toLowerCase()}` : ""}. We ring half an
            hour before we arrive. Pay on the day.
          </p>
          <button type="button" onClick={() => setSent("")}>
            Change it
          </button>
        </div>
      ) : (
        <form onSubmit={send}>
          <fieldset className={s.slots}>
            <legend>Next week</legend>
            {DAYS.map((d) => (
              <div key={d}>
                <span aria-hidden="true">{d}</span>
                {TIMES.map((t) => {
                  const id = `${d} ${t}`;
                  const taken = TAKEN.includes(id);
                  return (
                    <label key={t}>
                      <input
                        type="radio"
                        name="slot"
                        value={id}
                        aria-label={taken ? `${id}, taken` : id}
                        disabled={taken}
                        checked={slot === id}
                        onChange={() => setSlot(id)}
                      />
                      <span aria-hidden="true">{taken ? "Taken" : t}</span>
                    </label>
                  );
                })}
              </div>
            ))}
          </fieldset>
          <div className={s.fields}>
            <label>
              Where is it?
              <select
                name="place"
                value={about}
                onChange={(e) => setAbout(e.target.value as PlaceId | "")}
              >
                <option value="">Not sure, please look</option>
                {PLACES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Address
              <input name="address" required autoComplete="street-address" />
            </label>
            <label>
              Name
              <input name="name" required autoComplete="name" />
            </label>
            <label>
              Phone
              <input name="phone" type="tel" required autoComplete="tel" />
            </label>
            <button type="submit" className={s.primary}>
              Book {slot.replace(" ", ", ")}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
