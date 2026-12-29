"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./cafe-breakfast.module.css";
import { bill, exact, MAX_PEOPLE } from "./table";
import { useTable } from "./table-context";

const DAYS = ["Tuesday", "Wednesday", "Thursday", "Friday"];
const TIMES = [
  "8:00",
  "8:30",
  "9:00",
  "9:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
];
const SIZES = Array.from({ length: MAX_PEOPLE }, (_, i) => i + 1);

type Sent = {
  name: string;
  day: string;
  time: string;
  plates: boolean;
  dog: boolean;
  people: number;
};

export function Request() {
  const { table, dishes, send } = useTable();
  const [sent, setSent] = useState<Sent | null>(null);
  const done = useRef<HTMLDivElement>(null);
  const { total } = bill(dishes, table.people);

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setSent({
      name: String(data.get("name")).trim(),
      day: String(data.get("day")),
      time: String(data.get("time")),
      plates: data.has("plates"),
      dog: data.has("dog"),
      people: table.people,
    });
  };

  if (sent) {
    return (
      <div className={s.done} ref={done} tabIndex={-1} role="status">
        <h2>Thank you, {sent.name}</h2>
        <p>
          You asked for a table for {sent.people} on {sent.day} at {sent.time}
          {sent.dog ? ", with a dog" : ""}. We text you today to confirm it.
        </p>
        {sent.plates && (
          <p>We have your plates written down. You can still change them at the table.</p>
        )}
        <button type="button" className={s.button} onClick={() => setSent(null)}>
          Ask for another table
        </button>
      </div>
    );
  }

  return (
    <form className={s.form} onSubmit={submit}>
      <h2>Ask for a weekday table</h2>
      <fieldset className={s.dayPick}>
        <legend>Next week</legend>
        {DAYS.map((day, i) => (
          <label key={day}>
            <input type="radio" name="day" value={day} defaultChecked={i === 2} />
            <span>{day}</span>
          </label>
        ))}
      </fieldset>
      <label className={s.field}>
        Time
        <select name="time" defaultValue="9:30">
          {TIMES.map((time) => (
            <option key={time}>{time}</option>
          ))}
        </select>
      </label>
      <label className={s.field}>
        People
        <select
          value={table.people}
          onChange={(e) => send({ type: "people", people: Number(e.target.value) })}
        >
          {SIZES.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <label className={s.field}>
        Name
        <input name="name" required autoComplete="name" pattern=".*\S.*" />
      </label>
      <label className={s.field}>
        Mobile number
        <input
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          pattern="[0-9+ ]{8,}"
          title="Digits and spaces only"
        />
      </label>
      <div className={s.checks}>
        {dishes.length > 0 && (
          <label>
            <input type="checkbox" name="plates" defaultChecked />
            <span>
              Have my {dishes.length} {dishes.length === 1 ? "plate" : "plates"} ready,{" "}
              {exact(total)}
            </span>
          </label>
        )}
        <label>
          <input type="checkbox" name="dog" />
          <span>We are bringing a dog</span>
        </label>
      </div>
      <button type="submit" className={s.button}>
        Ask for this table
      </button>
    </form>
  );
}
