"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./dentist.module.css";

export const TREATMENTS = ["Check-up", "Cleaning", "Straightening", "Implant"];
const DAYS: [string, string[]][] = [
  ["Mon", ["8:15", "11:00", "14:30"]],
  ["Tue", ["9:30", "10:15", "16:45"]],
  ["Wed", ["8:00", "13:15"]],
  ["Thu", ["10:45", "12:00", "17:30"]],
  ["Fri", ["9:00", "15:00"]],
  ["Sat", ["9:45", "11:30"]],
];

/** A treatment card anywhere on the page can preselect itself in the form. */
export function PickTreatment({ name }: { name: string }) {
  return (
    // biome-ignore lint/a11y/useValidAnchor: it does navigate to #visit, the click only prefills the form
    <a
      href="#visit"
      onClick={() => dispatchEvent(new CustomEvent("halden:pick", { detail: name }))}
    >
      Book<span className={s.hidden}> {name.toLowerCase()}</span>
    </a>
  );
}

export function Booking() {
  const [what, setWhat] = useState(TREATMENTS[0]);
  const [day, setDay] = useState(1);
  const [time, setTime] = useState("9:30");
  const [sent, setSent] = useState("");
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pick = (event: Event) => {
      setWhat((event as CustomEvent<string>).detail);
      setSent("");
    };
    addEventListener("halden:pick", pick);
    return () => removeEventListener("halden:pick", pick);
  }, []);
  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(String(new FormData(event.currentTarget).get("name")).trim().split(" ")[0]);
  };

  if (sent) {
    return (
      <div className={s.form} data-done ref={done} tabIndex={-1}>
        <h3>
          See you {DAYS[day][0]}, {sent}.
        </h3>
        <p>
          {what} at {time}. We will text you the evening before. If you need to move it, reply to
          that text.
        </p>
        <button type="button" className={s.button} onClick={() => setSent("")}>
          Change the time
        </button>
      </div>
    );
  }
  return (
    <form className={s.form} onSubmit={submit}>
      <fieldset>
        <legend>What for</legend>
        <div className={s.chips}>
          {TREATMENTS.map((name) => (
            <label key={name}>
              <input
                type="radio"
                name="what"
                checked={what === name}
                onChange={() => setWhat(name)}
              />
              <span>{name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Next week</legend>
        <div className={s.chips} data-days>
          {DAYS.map(([name, times], i) => (
            <label key={name}>
              <input
                type="radio"
                name="day"
                checked={day === i}
                onChange={() => {
                  setDay(i);
                  setTime(times[0]);
                }}
              />
              <span>{name}</span>
            </label>
          ))}
        </div>
        <div className={s.chips}>
          {DAYS[day][1].map((slot) => (
            <label key={slot}>
              <input
                type="radio"
                name="time"
                checked={time === slot}
                onChange={() => setTime(slot)}
              />
              <span>{slot}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className={s.fields}>
        <label>
          Your name
          <input name="name" autoComplete="name" required />
        </label>
        <label>
          Mobile number
          <input name="phone" type="tel" autoComplete="tel" required />
        </label>
      </div>
      <button type="submit" className={s.button}>
        Book {DAYS[day][0]} at {time}
      </button>
    </form>
  );
}
