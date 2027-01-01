"use client";

import { Bell, BellRing } from "lucide-react";
import s from "./city-aquarium.module.css";
import { clock, FEEDS } from "./data";
import { useVisit } from "./visit";

export function Feeding() {
  const { reminders, toggle } = useVisit();
  return (
    <section className={s.feeding} id="feeding" aria-labelledby="feeding-title">
      <h2 id="feeding-title">Lunch is at ten, eleven, twelve…</h2>
      <ol>
        {FEEDS.map((f) => {
          const on = reminders.includes(f.id);
          return (
            <li key={f.id} data-on={on}>
              <time>{clock(f.time)}</time>
              <p>
                <b>{f.animal.name}</b>
                {f.animal.food}
              </p>
              <button
                type="button"
                aria-pressed={on}
                aria-label={`Remind me of ${f.animal.name}, ${clock(f.time)}`}
                onClick={() => toggle(f.id)}
              >
                {on ? <BellRing aria-hidden="true" /> : <Bell aria-hidden="true" />}
              </button>
            </li>
          );
        })}
      </ol>
      <p className={s.feedNote} aria-live="polite">
        {reminders.length
          ? `${reminders.length} on your ticket below. We ring a small bell in the room ten minutes before.`
          : "Press a bell and the time is printed on your ticket."}
      </p>
    </section>
  );
}
