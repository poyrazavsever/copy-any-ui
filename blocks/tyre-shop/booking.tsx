"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { useShop } from "./shop-context";
import { four, label, type Service, STORAGE, SWAP, TIERS } from "./sizes";
import s from "./tyre-shop.module.css";
import { FrontShape } from "./wheel";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const TIMES = ["08:30", "10:00", "11:30", "13:00", "14:30", "16:00"];
/** Per day: which times are gone. On Saturday the bay closes at 14:00. */
const GONE: Record<string, string[]> = {
  Monday: ["08:30", "10:00", "16:00"],
  Tuesday: ["11:30"],
  Wednesday: ["08:30", "13:00", "14:30"],
  Thursday: ["10:00", "16:00"],
  Friday: ["08:30", "11:30", "14:30", "16:00"],
  Saturday: ["08:30", "10:00", "14:30", "16:00"],
};

/** Other people's tyres on the rack: x and scale. The four in the middle are the customer's. */
const REST = [
  [130, 1],
  [350, 0.96],
  [566, 0.96],
  [786, 1],
  [1015, 0.92],
  [1225, 0.92],
  [2386, 1.05],
  [2618, 1.05],
  [2850, 0.94],
  [3062, 0.94],
  [3274, 0.94],
  [3490, 1],
];
const YOURS = [1473, 1691, 1909, 2127];

export function Booking() {
  const { size, season, tier, service, setService } = useShop();
  const [slot, setSlot] = useState("Tuesday 10:00");
  const [done, setDone] = useState(false);
  const doneRef = useRef<HTMLDivElement>(null);
  const chosen = TIERS.find((t) => t.id === tier) ?? TIERS[1];
  const price = { store: SWAP + STORAGE, swap: SWAP, fit: four(size, season, tier) };
  const jobs: { id: Service; name: string; text: string }[] = [
    {
      id: "store",
      name: "Swap and store",
      text: `Wheels changed over for £${SWAP}, the other set kept dry here for £${STORAGE} a season.`,
    },
    { id: "swap", name: "Swap only", text: "Bring your other wheels, take the first set home." },
    {
      id: "fit",
      name: "Four new tyres",
      text: `${chosen.maker} in ${label(size)}, fitted and balanced.`,
    },
  ];
  const job = jobs.find((j) => j.id === service) ?? jobs[0];
  const [day, time] = slot.split(" ");

  useEffect(() => {
    if (!done) return;
    doneRef.current?.focus({ preventScroll: true });
    doneRef.current?.scrollIntoView({ block: "nearest" });
  }, [done]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setDone(true);
  };

  return (
    <section className={s.book} id="book" aria-labelledby="book-title">
      <div className={s.bookHead}>
        <h2 id="book-title">Winter on, summer off</h2>
        <p>
          Twice a year we change your wheels over in half an hour. The set you are not using can
          stay on our rack, washed, marked with your plate and checked for wear.
        </p>
      </div>

      <div className={s.rack}>
        <svg viewBox="0 0 3600 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs>
            <g id="ts-front">
              <FrontShape w={205} R={316} />
            </g>
          </defs>
          <path className={s.post} d="M1333 0h24v700h-24zM2243 0h24v700h-24z" />
          {REST.map(([x, k]) => (
            <use
              key={x}
              href="#ts-front"
              transform={`translate(${x} ${(700 - 316 * k).toFixed(1)}) scale(${k})`}
            />
          ))}
          <g className={service === "store" ? s.kept : s.away}>
            {YOURS.map((x) => (
              <g key={x} transform={`translate(${x} 384)`}>
                <use href="#ts-front" />
                <rect x="-102.5" y="-70" width="205" height="96" className={s.tape} />
              </g>
            ))}
          </g>
        </svg>
        <p>{service === "store" ? "Your summer set, until spring" : "Room here for your set"}</p>
      </div>

      {done ? (
        <div className={s.done} ref={doneRef} tabIndex={-1} role="status">
          <h3>
            {day} next week, {time}
          </h3>
          <p>
            {job.name}, £{price[job.id]}. Pay when the car is back on the ground. Park by the orange
            door and leave the locking nut key on the seat.
          </p>
          <button type="button" className={s.button} onClick={() => setDone(false)}>
            Change the booking
          </button>
        </div>
      ) : (
        <form className={s.form} onSubmit={submit}>
          <fieldset className={s.jobs}>
            <legend>What do you need?</legend>
            {jobs.map((j) => (
              <label key={j.id}>
                <input
                  type="radio"
                  name="job"
                  checked={service === j.id}
                  onChange={() => setService(j.id)}
                />
                <span className={s.dot} />
                <span>
                  <b>{j.name}</b>
                  <span>{j.text}</span>
                </span>
                <b>£{price[j.id]}</b>
              </label>
            ))}
          </fieldset>

          <fieldset className={s.slots}>
            <legend>Free slots next week</legend>
            <div className={s.week}>
              {DAYS.map((d) => (
                <div key={d}>
                  <span aria-hidden="true">{d.slice(0, 3)}</span>
                  {TIMES.map((t) => {
                    const id = `${d} ${t}`;
                    return (
                      <label key={t}>
                        <input
                          type="radio"
                          name="slot"
                          aria-label={id}
                          disabled={GONE[d].includes(t)}
                          checked={slot === id}
                          onChange={() => setSlot(id)}
                        />
                        <span>{t}</span>
                      </label>
                    );
                  })}
                </div>
              ))}
            </div>
          </fieldset>

          <div className={s.who}>
            <label>
              Your name
              <input name="name" autoComplete="name" required />
            </label>
            <label>
              Number plate
              <input name="plate" autoComplete="off" autoCapitalize="characters" required />
            </label>
            <button type="submit" className={s.button}>
              Book {day.slice(0, 3)} {time}, £{price[job.id]}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
