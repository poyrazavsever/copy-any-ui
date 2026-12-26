"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { pounds, SEAT_PRICE } from "./goods";
import s from "./stationer.module.css";

/* Dates of 2027. Six people round one tray. */
const days = [
  { id: "feb-06", day: "Saturday 6 February", time: "10.00 to 13.00", left: 2 },
  { id: "feb-11", day: "Thursday 11 February", time: "18.30 to 21.30", left: 5 },
  { id: "feb-20", day: "Saturday 20 February", time: "10.00 to 13.00", left: 0 },
  { id: "mar-06", day: "Saturday 6 March", time: "10.00 to 13.00", left: 6 },
  { id: "mar-18", day: "Thursday 18 March", time: "18.30 to 21.30", left: 4 },
];

export function Workshops() {
  const [chosen, setChosen] = useState("feb-11");
  const [seats, setSeats] = useState(1);
  const [taken, setTaken] = useState<Record<string, number>>({});
  const [booked, setBooked] = useState("");
  const day = days.find((d) => d.id === chosen) ?? days[1];
  const left = (d: (typeof days)[number]) => d.left - (taken[d.id] ?? 0);
  const free = left(day);
  const count = Math.min(seats, Math.max(1, free));

  return (
    <form
      className={s.booking}
      onSubmit={(e) => {
        e.preventDefault();
        if (!free) return;
        setTaken((t) => ({ ...t, [day.id]: (t[day.id] ?? 0) + count }));
        setBooked(`${count === 1 ? "One place is" : `${count} places are`} yours on ${day.day}.`);
        setSeats(1);
        e.currentTarget.reset();
      }}
    >
      <fieldset className={s.days}>
        <legend className={s.srOnly}>Date</legend>
        {days.map((d) => (
          <label key={d.id} data-full={!left(d)}>
            <input
              type="radio"
              name="day"
              value={d.id}
              checked={chosen === d.id}
              disabled={!left(d)}
              onChange={() => {
                setChosen(d.id);
                setBooked("");
              }}
            />
            <span>{d.day}</span>
            <span>{d.time}</span>
            <span>{left(d) ? `${left(d)} left` : "Full"}</span>
          </label>
        ))}
      </fieldset>

      <div className={s.details}>
        <div className={s.seats}>
          <span id="seats-label">Places</span>
          <div className={s.stepper}>
            <button
              type="button"
              aria-label="One place less"
              disabled={count <= 1}
              onClick={() => setSeats(count - 1)}
            >
              <Minus aria-hidden />
            </button>
            <output aria-labelledby="seats-label">{count}</output>
            <button
              type="button"
              aria-label="One place more"
              disabled={count >= free}
              onClick={() => setSeats(count + 1)}
            >
              <Plus aria-hidden />
            </button>
          </div>
        </div>
        <label className={s.field}>
          <span>Name</span>
          <input type="text" name="name" autoComplete="name" required />
        </label>
        <label className={s.field}>
          <span>Email</span>
          <input type="email" name="email" autoComplete="email" required />
        </label>
        <button type="submit" className={s.button} disabled={!free}>
          {free ? `Book for ${pounds(count * SEAT_PRICE)}` : "This one is full"}
        </button>
        <p role="status">{booked && `${booked} We have sent you a note with the way here.`}</p>
      </div>
    </form>
  );
}
