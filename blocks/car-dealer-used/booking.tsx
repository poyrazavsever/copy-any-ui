"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./car-dealer-used.module.css";
import { CarView } from "./car-view";
import { inText } from "./cars";
import { CarSelect } from "./compare";
import { useYard } from "./yard-context";

const DAYS = ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const TIMES = ["9:30", "11:00", "13:00", "14:30", "16:00"];
const TAKEN = new Set([
  "Tuesday 11:00",
  "Wednesday 9:30",
  "Thursday 14:30",
  "Friday 13:00",
  "Friday 16:00",
  "Saturday 9:30",
  "Saturday 11:00",
  "Saturday 13:00",
]);

export function Booking() {
  const { car, setCarId } = useYard();
  const [slot, setSlot] = useState("Thursday 11:00");
  const [name, setName] = useState("");
  const [done, setDone] = useState(false);
  const result = useRef<HTMLDivElement>(null);
  const [day, time] = slot.split(" ");

  useEffect(() => {
    if (done) result.current?.focus();
  }, [done]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setDone(true);
  };

  return (
    <section className={s.drive} id="drive" aria-labelledby="drive-title">
      <div className={s.driveCar}>
        <h2 id="drive-title">Drive it for half an hour</h2>
        <p>Take it home and see if it fits the drive. Bring your driving licence.</p>
        <CarView car={car} dots="numbered" />
        <CarSelect
          id="drive-car"
          label="Car to drive"
          value={car.id}
          onChange={(id) => {
            setCarId(id);
            setDone(false);
          }}
        />
      </div>
      {done ? (
        <div className={s.done} ref={result} tabIndex={-1} role="status">
          <p>
            {day}, {time}
          </p>
          <p>
            The {inText(car)} will be out front with the keys in it
            {name.trim() ? `, ${name.trim()}` : ""}. We will ring if anything changes.
          </p>
          <button type="button" className={s.outline} onClick={() => setDone(false)}>
            Pick another time
          </button>
        </div>
      ) : (
        <form className={s.form} onSubmit={submit}>
          <fieldset className={s.week}>
            <legend className={s.hidden}>Day and time next week</legend>
            {DAYS.map((d) => (
              <div key={d} className={s.day}>
                <p>
                  {d.slice(0, 3)}
                  <span>{d.slice(3)}</span>
                </p>
                {TIMES.map((t) => {
                  const id = `${d} ${t}`;
                  const taken = TAKEN.has(id);
                  return (
                    <label key={t}>
                      <input
                        type="radio"
                        name="drive-slot"
                        value={id}
                        checked={slot === id}
                        disabled={taken}
                        aria-label={taken ? `${id}, taken` : id}
                        onChange={() => setSlot(id)}
                      />
                      <span>{t}</span>
                    </label>
                  );
                })}
              </div>
            ))}
          </fieldset>
          <div className={s.who}>
            <label>
              Your name
              <input
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              Phone
              <input
                required
                type="tel"
                autoComplete="tel"
                pattern="[0-9 +]{7,}"
                title="Digits only, at least seven"
              />
            </label>
            <button type="submit" className={s.primary}>
              Book {day.slice(0, 3)} {time}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
