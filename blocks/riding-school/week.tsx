"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { FILTERS, pounds, priceFor, slotName, WEEK } from "./lessons";
import { Riders } from "./prices";
import s from "./riding-school.module.css";
import { useSchool } from "./school-context";

export function Week() {
  const { filter, setFilter, slot, pick, riders, ten, kind } = useSchool();
  const [sent, setSent] = useState("");
  const done = useRef<HTMLDivElement>(null);
  const day = WEEK.find((d) => d.slots.some((x) => x.id === slot?.id));
  const sum = priceFor(kind, ten, riders);

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!slot || !day) return;
    setSent(
      `${slotName(slot.what)}, ${day.day} ${day.date} at ${slot.time}, ${riders} ${riders === 1 ? "rider" : "riders"}, ${pounds(sum.total)}${ten ? " for ten lessons" : ""}.`,
    );
  };

  return (
    <>
      <div className={s.planTop}>
        <fieldset className={s.filters}>
          <legend className={s.hidden}>Show lessons</legend>
          {FILTERS.map((f) => (
            <label key={f.id}>
              <input
                type="radio"
                name="filter"
                checked={filter === f.id}
                onChange={() => setFilter(f.id)}
              />
              <span>{f.name}</span>
            </label>
          ))}
        </fieldset>
        <Riders />
      </div>
      <ol className={s.week}>
        {WEEK.map((d) => {
          const list = d.slots.filter((x) => filter === "all" || x.what === filter);
          return (
            <li key={d.day}>
              <h3>
                {d.day} <span>{d.date}</span>
              </h3>
              {list.length === 0 && <p className={s.none}>Nothing of this kind</p>}
              {list.map((x) => {
                const fits = x.free >= riders;
                return (
                  <button
                    key={x.id}
                    type="button"
                    disabled={!fits}
                    aria-pressed={slot?.id === x.id}
                    onClick={() => {
                      setSent("");
                      pick(x);
                    }}
                  >
                    <b>{x.time}</b>
                    <span>{slotName(x.what)}</span>
                    <small>{x.free === 0 ? "Full" : `${x.free} free`}</small>
                  </button>
                );
              })}
            </li>
          );
        })}
      </ol>
      <div className={s.book}>
        {sent ? (
          <div className={s.done} ref={done} tabIndex={-1} role="status">
            <h3>See you in the yard.</h3>
            <p>{sent} Come fifteen minutes early in long trousers.</p>
            <button type="button" className={s.plain} onClick={() => setSent("")}>
              Change something
            </button>
          </div>
        ) : (
          <form onSubmit={send}>
            <p className={s.chosen} aria-live="polite">
              {slot && day ? (
                <>
                  <b>
                    {day.day} at {slot.time}
                  </b>
                  {slotName(slot.what)}, {riders} {riders === 1 ? "rider" : "riders"},{" "}
                  {pounds(sum.total)}
                  {ten && " for ten lessons, this is the first"}
                </>
              ) : (
                <>
                  <b>Pick a time above</b>
                  Then leave your name and we keep the place.
                </>
              )}
            </p>
            <label>
              Name
              <input name="name" autoComplete="name" required />
            </label>
            <label>
              Email
              <input name="email" type="email" autoComplete="email" required />
            </label>
            <button type="submit" className={s.button} disabled={!slot}>
              Keep my place
            </button>
          </form>
        )}
      </div>
    </>
  );
}
