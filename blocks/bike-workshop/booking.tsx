"use client";

import { X } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./bike-workshop.module.css";
import { HOOKS, pounds, slots, total, week } from "./shop";
import { useShop } from "./workshop";

const hooks = Array.from({ length: HOOKS }, (_, i) => i);

function Hung({ mine }: { mine?: boolean }) {
  return (
    <svg className={s.hung} viewBox="0 12.5 48 45" data-mine={mine || undefined} aria-hidden="true">
      <circle cx="24" cy="35" r="20.5" />
      <circle cx="24" cy="35" r="3" />
      <path d="M24 15V55M4 35H44M9.900 20.900L38.100 49.100M38.100 20.900L9.900 49.100" />
    </svg>
  );
}

export function Booking() {
  const { ticket, setTicket } = useShop();
  const [id, setId] = useState("wed");
  const [slot, setSlot] = useState(0);
  const [done, setDone] = useState(false);
  const note = useRef<HTMLDivElement>(null);
  const day = week.find((d) => d.id === id) ?? week[1];
  const times = slots(id);

  useEffect(() => {
    if (done) note.current?.focus();
  }, [done]);

  const send = (e: FormEvent) => {
    e.preventDefault();
    setDone(true);
  };

  return (
    <section className={s.book} id="book" aria-labelledby="book-title">
      <h2 id="book-title">Pick a hook</h2>

      <fieldset className={s.rail} disabled={done}>
        <legend className={s.srOnly}>Day, week of 4 May</legend>
        {week.map((d) => {
          const free = HOOKS - d.taken;
          return (
            <label key={d.id} data-full={!free || undefined}>
              <input
                type="radio"
                name="day"
                disabled={!free}
                checked={id === d.id}
                onChange={() => setId(d.id)}
              />
              <span className={s.hooks} aria-hidden="true">
                {hooks.map((h) => (
                  <i key={h}>
                    {h < d.taken && <Hung />}
                    {h === d.taken && id === d.id && <Hung mine />}
                  </i>
                ))}
              </span>
              <b>{d.day}</b>
              <small>
                {d.date}, {free ? `${free} free` : "full"}
              </small>
            </label>
          );
        })}
      </fieldset>

      {done ? (
        <div className={s.booked} tabIndex={-1} ref={note} role="status">
          <h3>Hook {day.taken + 1} is yours</h3>
          <p>
            Bring it on {day.day} {day.date}, {times[slot]}. We ring you with the price before we
            start, and it is ready on {day.ready}.
          </p>
          <button type="button" className={s.ghost} onClick={() => setDone(false)}>
            Change something
          </button>
        </div>
      ) : (
        <form className={s.bookForm} onSubmit={send}>
          <fieldset className={s.slots}>
            <legend>Drop it off</legend>
            {times.map((t, i) => (
              <label key={t}>
                <input type="radio" name="slot" checked={slot === i} onChange={() => setSlot(i)} />
                <span>{t}</span>
              </label>
            ))}
          </fieldset>
          <div className={s.fields}>
            <label>
              Name
              <input name="name" autoComplete="name" required />
            </label>
            <label>
              Phone
              <input name="phone" type="tel" autoComplete="tel" required />
            </label>
            {ticket ? (
              <div className={s.ticket}>
                <p>
                  {ticket.title} <b>about {pounds(total(ticket.lines))}</b>
                </p>
                <button type="button" onClick={() => setTicket(null)} aria-label="Remove this job">
                  <X aria-hidden="true" />
                </button>
              </div>
            ) : (
              <label className={s.wide}>
                What is wrong with it
                <input name="job" placeholder="It clicks when I climb" required />
              </label>
            )}
          </div>
          <div className={s.promise}>
            <p>
              Ready on <strong>{day.ready}</strong>
            </p>
            <button type="submit" className={s.button}>
              Hang it here
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
