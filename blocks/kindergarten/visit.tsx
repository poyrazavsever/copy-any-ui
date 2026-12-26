"use client";

import { type FormEvent, useRef, useState } from "react";
import s from "./kindergarten.module.css";

const groups = [
  { id: "nest", name: "Nest", ages: "1 and 2", all: 12, free: 2, from: "from March" },
  { id: "big", name: "Big room", ages: "3 to 6", all: 20, free: 3, from: "from February" },
];
const visits = ["Tuesday 12 January", "Thursday 14 January", "Tuesday 19 January"];

export function Visit() {
  const [group, setGroup] = useState("big");
  const [day, setDay] = useState(visits[0]);
  const [sent, setSent] = useState<{ name: string; day: string; group: string } | null>(null);
  const done = useRef<HTMLDivElement>(null);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("child")).trim();
    setSent({ name, day, group: groups.find((g) => g.id === group)?.name ?? "" });
    requestAnimationFrame(() => done.current?.focus());
  };

  return (
    <section className={s.visit} id="visit" aria-labelledby="visit-title">
      <h2 id="visit-title">Five pegs are free</h2>
      {sent ? (
        <div className={s.done} ref={done} tabIndex={-1}>
          <h3>
            See you and {sent.name} on {sent.day}, 9:30
          </h3>
          <p>
            Ring the low bell, not the high one. We look at the {sent.group} first and stay until
            the snack is gone, about an hour.
          </p>
          <button type="button" className={s.quiet} onClick={() => setSent(null)}>
            Change the visit
          </button>
        </div>
      ) : (
        <form onSubmit={send}>
          <fieldset className={s.pegs}>
            <legend>Which group?</legend>
            {groups.map((g) => (
              <label key={g.id}>
                <input
                  type="radio"
                  name="group"
                  value={g.id}
                  checked={group === g.id}
                  onChange={() => setGroup(g.id)}
                />
                <span className={s.pegName}>
                  <b>{g.name}</b> {g.ages}
                </span>
                <span className={s.pegRow} aria-hidden="true">
                  {Array.from({ length: g.all }, (_, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: a fixed row of equal pegs
                    <i key={i} data-free={i >= g.all - g.free || undefined} />
                  ))}
                </span>
                <span className={s.pegFree}>
                  {g.free} of {g.all} free {g.from}
                </span>
              </label>
            ))}
          </fieldset>
          <div className={s.book}>
            <fieldset className={s.dates}>
              <legend>Come and see, always at 9:30</legend>
              {visits.map((v) => {
                const [week, date, month] = v.split(" ");
                return (
                  <label key={v}>
                    <input
                      type="radio"
                      name="day"
                      value={v}
                      checked={day === v}
                      onChange={() => setDay(v)}
                    />
                    <span>
                      {week}
                      <b>{date}</b>
                      {month}
                    </span>
                  </label>
                );
              })}
            </fieldset>
            <div className={s.fields}>
              <label>
                Your child's first name
                <input name="child" required autoComplete="off" />
              </label>
              <label>
                Your email
                <input name="email" type="email" required autoComplete="email" />
              </label>
              <button type="submit" className={s.button}>
                Book the visit
              </button>
            </div>
          </div>
        </form>
      )}
    </section>
  );
}
