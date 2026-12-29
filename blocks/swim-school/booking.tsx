"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  clock,
  DAYS,
  dayOf,
  GROUPS,
  isAdult,
  levelName,
  PHONE,
  PRICES,
  places,
  pounds,
  WEEK_PRICE,
  WEEKS,
} from "./school";
import { useSchool } from "./state";
import s from "./swim-school.module.css";

/** Words and price for whatever is picked: a weekly group or a holiday week. */
function describe(id: string) {
  const group = GROUPS.find((g) => g.id === id);
  if (group) {
    const price = PRICES[isAdult(group.level) ? 1 : 0].ten;
    return {
      title: `${levelName(group.level)}, ${dayOf(group.day).name} ${clock(group.start)}`,
      detail: `Ten lessons from ${dayOf(group.day).first}, ${pounds(price)}`,
      full: group.free === 0,
    };
  }
  const week = WEEKS.find((w) => w.id === id);
  if (week) {
    return {
      title: week.name,
      detail: `Five lessons from ${week.days[0]} ${week.month}, ${pounds(WEEK_PRICE)}`,
      full: false,
    };
  }
  return null;
}

export function Booking() {
  const { choice, setChoice } = useSchool();
  const [sent, setSent] = useState<{ name: string; to: string } | null>(null);
  const done = useRef<HTMLDivElement>(null);
  const picked = describe(choice);

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new pick opens the form again
  useEffect(() => setSent(null), [choice]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSent({ name: String(data.get("swimmer")).trim(), to: String(data.get("contact")).trim() });
  };

  if (sent && picked) {
    return (
      <div className={s.sent} ref={done} tabIndex={-1} role="status">
        <h3>
          {picked.full ? `${sent.name} is on the waiting list` : `A place is held for ${sent.name}`}
        </h3>
        <p>
          <b>{picked.title}.</b> {picked.detail}.
        </p>
        <p>
          {picked.full
            ? `We write to ${sent.to} as soon as a place comes free. Nothing to pay until then.`
            : `We write to ${sent.to} today with a payment link. The place is yours for two days.`}
        </p>
        <button type="button" className={s.quiet} onClick={() => setSent(null)}>
          Change something
        </button>
      </div>
    );
  }

  return (
    <form className={s.form} onSubmit={submit}>
      <label htmlFor="swim-group">Group</label>
      <select
        id="swim-group"
        required
        value={choice}
        onChange={(event) => setChoice(event.target.value)}
      >
        <option value="">Choose a time</option>
        {DAYS.map((day) => (
          <optgroup key={day.id} label={day.name}>
            {GROUPS.filter((g) => g.day === day.id)
              .sort((a, b) => a.start - b.start)
              .map((g) => (
                <option key={g.id} value={g.id}>
                  {day.short} {clock(g.start)} {isAdult(g.level) ? "" : `Level ${g.level}, `}
                  {levelName(g.level)} ({places(g.free).toLowerCase()})
                </option>
              ))}
          </optgroup>
        ))}
        <optgroup label="Holiday weeks">
          {WEEKS.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}, {w.days[0]} to {w.days[4]} {w.month}
            </option>
          ))}
        </optgroup>
      </select>
      <div className={s.fields}>
        <div>
          <label htmlFor="swim-name">Swimmer's name</label>
          <input id="swim-name" name="swimmer" required autoComplete="off" pattern=".*\S.*" />
        </div>
        <div>
          <label htmlFor="swim-contact">Your email</label>
          <input id="swim-contact" name="contact" type="email" required autoComplete="email" />
        </div>
      </div>
      <label htmlFor="swim-note">Anything the teacher should know? (optional)</label>
      <textarea id="swim-note" name="note" rows={3} />
      <div className={s.send}>
        <button type="submit" className={s.button}>
          {picked?.full ? "Join the waiting list" : "Hold my place"}
        </button>
        <p aria-live="polite">
          {picked ? `${picked.detail}. Nothing to pay now.` : `Or ring us on ${PHONE}.`}
        </p>
      </div>
    </form>
  );
}
