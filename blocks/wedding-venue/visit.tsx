"use client";

import { type FormEvent, useState } from "react";
import s from "./wedding-venue.module.css";

const TIMES = ["11:00", "13:00", "15:00"];
/** Sundays before the season opens. The second list is what has gone. */
const DAYS: [string, string[]][] = [
  ["17 January", ["11:00"]],
  ["31 January", []],
  ["14 February", ["11:00", "13:00"]],
  ["28 February", ["15:00"]],
];

export function Visit() {
  const [slot, setSlot] = useState("31 January at 11:00");
  const [name, setName] = useState("");
  const [sent, setSent] = useState(false);

  function send(event: FormEvent) {
    event.preventDefault();
    setSent(true);
  }

  if (sent)
    return (
      <div className={s.sent} role="status">
        <p>
          See you on Sunday {slot}
          {name.trim() ? `, ${name.trim()}` : ""}.
        </p>
        <p>Wear boots. The kettle is on in the cowhouse kitchen, first door on the left.</p>
        <button type="button" className={s.quiet} onClick={() => setSent(false)}>
          Change the time
        </button>
      </div>
    );

  return (
    <form className={s.visitForm} onSubmit={send}>
      <fieldset>
        <legend>Sundays, about an hour</legend>
        {DAYS.map(([day, gone]) => (
          <div key={day}>
            <span>{day}</span>
            {TIMES.map((t) => (
              <label key={t} data-taken={gone.includes(t) || undefined}>
                <input
                  type="radio"
                  name="wv-visit"
                  disabled={gone.includes(t)}
                  checked={slot === `${day} at ${t}`}
                  aria-label={`${day} at ${t}${gone.includes(t) ? ", taken" : ""}`}
                  onChange={() => setSlot(`${day} at ${t}`)}
                />
                <span aria-hidden="true">{t}</span>
              </label>
            ))}
          </div>
        ))}
      </fieldset>
      <div className={s.fields}>
        <label>
          <span>Your names</span>
          <input
            name="name"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          <span>Phone or email</span>
          <input name="contact" required />
        </label>
        <button type="submit">Come and see it</button>
      </div>
    </form>
  );
}
