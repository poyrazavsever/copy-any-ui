"use client";

import { useEffect, useState } from "react";
import { pounds, SLICE } from "./menu";
import s from "./night-pizza.module.css";

const DAYS = [
  {
    day: "Monday",
    slice: "Pear and gorgonzola",
    about: "Sweet, salty, and gone before the pubs close.",
    contains: "wheat, milk",
  },
  {
    day: "Tuesday",
    slice: "Pumpkin and sage",
    about: "Pumpkin roasted until it nearly gives up, sage fried in butter.",
    contains: "wheat, milk",
  },
  {
    day: "Wednesday",
    slice: "Sausage and broccoli",
    about: "Pork and fennel sausage with purple sprouting broccoli.",
    contains: "wheat, milk",
  },
  {
    day: "Thursday",
    slice: "Red pepper and capers",
    about: "Peppers blackened in the oven, peeled by hand, capers on top.",
    contains: "wheat, milk",
  },
  {
    day: "Friday",
    slice: "Tuna and red onion",
    about: "Tuna goes on after the oven, so it stays soft. Lemon if you ask.",
    contains: "wheat, milk, fish",
  },
  {
    day: "Saturday",
    slice: "Meatball",
    about: "Beef meatballs cut in half so they stay put on the walk home.",
    contains: "wheat, milk, egg",
  },
  {
    day: "Sunday",
    slice: "Four cheeses",
    about: "Mozzarella, gorgonzola, fontina, pecorino. Nothing else, on purpose.",
    contains: "wheat, milk",
  },
];

export function Week() {
  const [open, setOpen] = useState(4);
  const [today, setToday] = useState<number | null>(null);

  useEffect(() => {
    // Until we have locked up at three, it is still last night.
    const night = new Date(Date.now() - 3 * 3600_000);
    const index = (night.getDay() + 6) % 7;
    setToday(index);
    setOpen(index);
  }, []);

  const d = DAYS[open];

  return (
    <section className={s.week} id="week" aria-labelledby="week-title">
      <h2 id="week-title">Slice of the day</h2>
      <fieldset className={s.days}>
        <legend className={s.hidden}>Day of the week</legend>
        {DAYS.map(({ day }, i) => (
          <label key={day}>
            <input
              type="radio"
              name="day"
              className={s.hidden}
              checked={i === open}
              onChange={() => setOpen(i)}
            />
            <span>
              {day.slice(0, 3)}
              <i>{day.slice(3)}</i>
            </span>
          </label>
        ))}
      </fieldset>
      <div className={s.special} aria-live="polite">
        <p className={s.specialName} key={d.day}>
          {d.slice}
        </p>
        <p>{d.about}</p>
        <p>
          {open === today ? "Tonight" : d.day} at the counter only, {pounds(SLICE)} like every other
          slice. Contains {d.contains}.
        </p>
      </div>
    </section>
  );
}
