"use client";

import { Check, Minus, Plus } from "lucide-react";
import { Fragment, useEffect, useId, useRef, useState } from "react";
import s from "./pottery-studio.module.css";

type Kind = {
  day: string;
  name: string;
  from: string;
  to: string;
  price: number;
  text: string;
};

const kinds: Record<string, Kind> = {
  Wednesday: {
    day: "Wednesday",
    name: "First bowl",
    from: "18:30",
    to: "21:00",
    price: 42,
    text: "Your first evening at the wheel. You keep the best one, we recycle the rest.",
  },
  Thursday: {
    day: "Thursday",
    name: "Handles",
    from: "18:30",
    to: "20:30",
    price: 36,
    text: "Pull a handle from a lump of clay and put it on a mug so that it stays there.",
  },
  Saturday: {
    day: "Saturday",
    name: "Dip day",
    from: "10:00",
    to: "13:00",
    price: 48,
    text: "Three fired bowls, six buckets, no talent needed. They go in the next kiln.",
  },
  Sunday: {
    day: "Sunday",
    name: "Kiln opening",
    from: "10:00",
    to: "11:00",
    price: 0,
    text: "We open the door together and pass everything round while it is still warm.",
  },
};

/** April 2027 starts on a Thursday. The bench is closed on Mondays and has no classes on Tuesdays. */
const names = ["Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const weeks: (number | null)[][] = [
  [null, 1, 2, 3, 4],
  [7, 8, 9, 10, 11],
  [14, 15, 16, 17, 18],
  [21, 22, 23, 24, 25],
  [28, 29, 30, null, null],
];
const placesLeft: Record<number, number> = {
  1: 0,
  3: 2,
  4: 9,
  7: 3,
  8: 5,
  10: 0,
  11: 14,
  14: 6,
  15: 1,
  17: 4,
  18: 12,
  21: 8,
  22: 7,
  24: 6,
  25: 16,
  28: 8,
  29: 4,
};

const nameOf = (day: number) =>
  names[weeks.flatMap((w) => w.indexOf(day)).find((i) => i >= 0) ?? 0];

export function Classes() {
  const [day, setDay] = useState(14);
  const [count, setCount] = useState(2);
  const [taken, setTaken] = useState<Record<number, number>>({});
  const [done, setDone] = useState<{ day: number; count: number; email: string } | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const picked = useRef(false);
  const id = useId();

  const left = (d: number) => placesLeft[d] - (taken[d] ?? 0);
  const kind = kinds[nameOf(day)];
  const most = Math.min(6, left(day));
  const booked = done?.day === day ? done : null;

  useEffect(() => {
    if (picked.current && day) panel.current?.scrollIntoView({ block: "nearest" });
  }, [day]);

  return (
    <section className={s.classes} id="classes" aria-labelledby="classes-title">
      <div className={s.head}>
        <h2 id="classes-title">April at the wheel</h2>
        <p>Clay, aprons, glaze and the firing are in the price. Short nails help.</p>
      </div>

      <div className={s.calendar}>
        <div className={s.weekdays} aria-hidden="true">
          {names.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
        {weeks.map((week) => (
          <Fragment key={week.find(Boolean)}>
            <ul className={s.week}>
              {week.map((d, i) => {
                const k = kinds[names[i]];
                if (!d) return <li key={names[i]} className={s.noDay} aria-hidden="true" />;
                if (!k)
                  return (
                    <li key={d} className={s.firing}>
                      <span className={s.date}>
                        <span className={s.short}>{names[i].slice(0, 3)} </span>
                        {d}
                      </span>
                      <span>Kiln on, 06:00</span>
                    </li>
                  );
                const n = left(d);
                return (
                  <li key={d}>
                    <button
                      type="button"
                      aria-pressed={d === day}
                      disabled={!n && booked?.day !== d}
                      aria-label={`${names[i]} ${d} April, ${k.name}, ${k.from}, ${n ? `${n} places left` : "full"}`}
                      onClick={() => {
                        picked.current = true;
                        setDay(d);
                        setCount((c) => Math.max(1, Math.min(c, 6, left(d))));
                      }}
                    >
                      <span className={s.date}>
                        <span className={s.short}>{names[i].slice(0, 3)} </span>
                        {d}
                      </span>
                      <span className={s.what}>{k.name}</span>
                      <span className={s.left}>{n ? `${n} left` : "Full"}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {week.includes(day) && (
              <div className={s.booking} ref={panel}>
                <div>
                  <h3>
                    {kind.name}, {kind.day} {day} April
                  </h3>
                  <p>
                    {kind.from} to {kind.to}. {kind.text}
                  </p>
                </div>
                {booked ? (
                  <div className={s.booked} role="status">
                    <Check aria-hidden="true" />
                    <p>
                      {booked.count === 1 ? "One place is" : `${booked.count} places are`} yours.
                      The details went to {booked.email}.
                    </p>
                    <button
                      type="button"
                      className={s.quiet}
                      onClick={() => {
                        setTaken((t) => ({ ...t, [day]: 0 }));
                        setCount(booked.count);
                        setDone(null);
                      }}
                    >
                      Change it
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const email = String(new FormData(e.currentTarget).get("email"));
                      setTaken((t) => ({ ...t, [day]: count }));
                      setDone({ day, count, email });
                    }}
                  >
                    <div className={s.stepper}>
                      <span id={`${id}-places`}>Places</span>
                      <div>
                        <button
                          type="button"
                          aria-label="One place less"
                          disabled={count < 2}
                          onClick={() => setCount(count - 1)}
                        >
                          <Minus aria-hidden="true" />
                        </button>
                        <output aria-labelledby={`${id}-places`}>{count}</output>
                        <button
                          type="button"
                          aria-label="One place more"
                          disabled={count >= most}
                          onClick={() => setCount(count + 1)}
                        >
                          <Plus aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <label className={s.field}>
                      Email
                      <input
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="you@example.com"
                      />
                    </label>
                    <button type="submit" className={s.button}>
                      {kind.price ? `Book for £${count * kind.price}` : "Come, it is free"}
                    </button>
                  </form>
                )}
              </div>
            )}
          </Fragment>
        ))}
      </div>
    </section>
  );
}
