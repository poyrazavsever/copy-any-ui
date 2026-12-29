"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { BEDS, SIZES } from "./data";
import s from "./mattress-shop.module.css";
import { useShop } from "./shop";

const WEEK = ["10:00", "11:30", "14:00", "16:30"];
const SATURDAY = ["9:00", "10:30", "13:00", "15:00"];
const DAYS = [
  { short: "Tue", long: "Tuesday", date: 12, times: WEEK, taken: ["10:00"] },
  { short: "Wed", long: "Wednesday", date: 13, times: WEEK, taken: ["14:00", "16:30"] },
  { short: "Thu", long: "Thursday", date: 14, times: WEEK, taken: [] },
  { short: "Fri", long: "Friday", date: 15, times: WEEK, taken: ["11:30"] },
  { short: "Sat", long: "Saturday", date: 16, times: SATURDAY, taken: ["10:30", "13:00"] },
];

export function Visit() {
  const { bed, size, feel } = useShop();
  const [slot, setSlot] = useState<{ day: number; time: string }>({ day: 2, time: "11:30" });
  const [sent, setSent] = useState<string | null>(null);
  const done = useRef<HTMLDivElement>(null);
  const day = DAYS[slot.day];
  const when = `${day.long} ${day.date} January at ${slot.time}`;
  const what = `${BEDS.find((b) => b.id === bed)?.name}, ${SIZES[size].name.toLowerCase()}, ${feel}`;

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSent(String(new FormData(e.currentTarget).get("name") ?? "").trim() || "you");
  }

  return (
    <section className={s.visit} id="visit" aria-labelledby="ms-visit">
      <div className={s.visitText}>
        <h2 id="ms-visit">A quiet room, one bed, the door shut</h2>
        <p>
          You cannot judge a bed in a coat with somebody watching. So we have a room at the back
          with a lamp, a coat hook and your bed made up in your firmness.
        </p>
        <p>
          Bring your own pillow. Take ten minutes, or the whole forty-five. Nobody comes in until
          you do.
        </p>
      </div>
      {sent ? (
        <div className={s.done} ref={done} tabIndex={-1} role="status">
          <h3>The room is yours, {sent}</h3>
          <p>{when}</p>
          <p>We will have this one made up: {what}.</p>
          <button type="button" className={s.button} onClick={() => setSent(null)}>
            Change the time
          </button>
        </div>
      ) : (
        <form className={s.form} onSubmit={submit}>
          <fieldset className={s.week}>
            <legend>Week of 12 January, 45 minutes, free</legend>
            {DAYS.map((d, i) => (
              <div key={d.short}>
                <p>
                  {d.short} <b>{d.date}</b>
                </p>
                {d.times.map((time) => (
                  <label key={time}>
                    <input
                      type="radio"
                      name="slot"
                      aria-label={`${d.long} ${d.date} January, ${time}`}
                      disabled={d.taken.includes(time)}
                      checked={slot.day === i && slot.time === time}
                      onChange={() => setSlot({ day: i, time })}
                    />
                    <span>{time}</span>
                  </label>
                ))}
              </div>
            ))}
          </fieldset>
          <p className={s.made}>
            Made up for you: <b>{what}</b>
          </p>
          <div className={s.fields}>
            <label>
              Your name
              <input name="name" autoComplete="name" required />
            </label>
            <label>
              Phone
              <input name="phone" type="tel" autoComplete="tel" required />
            </label>
          </div>
          <button type="submit" className={s.button}>
            Book {day.long} at {slot.time}
          </button>
        </form>
      )}
    </section>
  );
}

/** On phones the booking stays under the thumb between the questions and the form. */
export function Dock() {
  const [away, setAway] = useState(true);
  useEffect(() => {
    const start = document.getElementById("beds");
    const form = document.getElementById("visit");
    if (!form || !start) return;
    const seen = new IntersectionObserver(
      () => {
        const fold = window.innerHeight;
        setAway(
          start.getBoundingClientRect().top > fold * 0.6 || form.getBoundingClientRect().top < fold,
        );
      },
      { rootMargin: "0px 0px -40% 0px" },
    );
    const near = new IntersectionObserver(() =>
      setAway(
        start.getBoundingClientRect().top > window.innerHeight * 0.6 ||
          form.getBoundingClientRect().top < window.innerHeight,
      ),
    );
    seen.observe(start);
    near.observe(form);
    return () => {
      seen.disconnect();
      near.disconnect();
    };
  }, []);
  return (
    <a className={s.dock} href="#visit" data-away={away} tabIndex={away ? -1 : undefined}>
      Book the quiet room
    </a>
  );
}
