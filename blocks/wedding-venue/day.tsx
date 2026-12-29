"use client";

import type { CSSProperties } from "react";
import { describe } from "./seating";
import { useWedding } from "./wedding";
import s from "./wedding-venue.module.css";

/** Each row is as tall as it lasts: one hour is one step of --hour. */
export function Day() {
  const { guests, layout, extras } = useWedding();
  const { fit, seated } = describe(guests, layout);
  const late = extras.includes("late");
  const rows = [
    {
      time: "12:00",
      hours: 1.5,
      what: "The barn is yours",
      more: "Flowers, cake and family first. Guests come from one o'clock.",
    },
    {
      time: "13:30",
      hours: 1,
      what: "You marry",
      more: "In the orchard, or indoors if it is wet.",
    },
    {
      time: "14:30",
      hours: 1.5,
      what: "Drinks in the yard",
      more: extras.includes("drink")
        ? `${guests} glasses are poured and waiting.`
        : "The bar opens. Photographs while the light is good.",
    },
    {
      time: "16:00",
      hours: 3.5,
      what: "Everybody sits",
      more: `Three courses for ${guests}, at ${seated}. Speeches whenever you like.`,
    },
    {
      time: "19:30",
      hours: 3,
      what: "First song",
      more: {
        both: "The band is already set up. Nobody has to move a chair.",
        floor: "The floor is ready and the DJ has the corner.",
        none: "We clear tables for forty minutes, then the floor opens at ten past eight.",
      }[fit],
    },
    {
      time: "22:30",
      hours: 2.5,
      what: late ? "Toasties" : "Second wind",
      more: late
        ? `Cheese and pickle, ${guests} of them, carried round on trays.`
        : "Fires in the yard. Toasties too, if you add them.",
    },
    {
      time: "01:00",
      hours: 2,
      what: "Quieter songs",
      more: "The bar takes last orders at half past two.",
    },
    {
      time: "03:00",
      hours: 0,
      what: "Lights up",
      more: "Taxis at the gate. Tidying can wait until eleven.",
    },
  ];
  return (
    <section className={s.day} id="day" aria-labelledby="wv-day">
      <h2 id="wv-day">Noon to three at night</h2>
      <ol>
        {rows.map((r) => (
          <li key={r.time} style={{ "--hours": r.hours } as CSSProperties}>
            <time dateTime={r.time}>{r.time}</time>
            <h3>{r.what}</h3>
            <p>{r.more}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
