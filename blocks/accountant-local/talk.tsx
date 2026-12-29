"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./accountant-local.module.css";
import { useAnswers } from "./answers";
import { fee, people } from "./books";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const TIMES = ["9:00", "10:30", "14:00", "15:30"];
const TAKEN = [
  "Monday 9:00",
  "Monday 10:30",
  "Tuesday 14:00",
  "Wednesday 9:00",
  "Wednesday 15:30",
  "Thursday 10:30",
  "Friday 9:00",
  "Friday 14:00",
  "Friday 15:30",
];
const PLACES = [
  { id: "phone", label: "By phone", said: "We will ring you" },
  { id: "yours", label: "At your place", said: "We will come to you" },
  { id: "ours", label: "At our office", said: "Come to 6 Bellfounder Street" },
];

export function Talk() {
  const { answers } = useAnswers();
  const { kind, total } = fee(answers);
  const [slot, setSlot] = useState("Tuesday 10:30");
  const [place, setPlace] = useState("phone");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [hint, setHint] = useState("");
  const [sent, setSent] = useState(false);
  const thanks = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (sent) thanks.current?.focus();
  }, [sent]);

  function send(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setHint("Please tell us your name.");
    if (phone.replace(/\D/g, "").length < 7) return setHint("Please add a phone number.");
    setHint("");
    setSent(true);
  }

  const [day, time] = slot.split(" ");
  const summary = `${kind.label}, about ${answers.receipts} receipts a month, ${
    answers.staff ? `${people(answers.staff)} to pay` : "no staff"
  }. That is £${total} a month.`;

  return (
    <section className={s.talk} id="talk" aria-labelledby="talk-title">
      <div className={s.talkHead}>
        <h2 id="talk-title">Half an hour, no homework</h2>
        <p>
          The first talk is free. Bring the box or just bring questions. Afterwards you get one page
          with the fee on it, and you decide.
        </p>
        <div className={s.known}>
          <p>{summary}</p>
          <a href="#top">Change the answers</a>
        </div>
      </div>

      {sent ? (
        <div className={s.thanks}>
          <h3 ref={thanks} tabIndex={-1}>
            {day} at {time}, {name.trim()}.
          </h3>
          <p>
            {PLACES.find((p) => p.id === place)?.said}. If something changes, call 01632 960549.
          </p>
          <button type="button" className={s.button} onClick={() => setSent(false)}>
            Change the time
          </button>
        </div>
      ) : (
        <form onSubmit={send} noValidate>
          <fieldset className={s.week}>
            <legend>When, next week?</legend>
            {DAYS.map((d) => (
              <div key={d}>
                <p>
                  <abbr title={d}>{d.slice(0, 3)}</abbr>
                </p>
                {TIMES.map((t) => {
                  const id = `${d} ${t}`;
                  const taken = TAKEN.includes(id);
                  return (
                    <label key={t}>
                      <input
                        type="radio"
                        name="slot"
                        aria-label={taken ? `${id}, taken` : id}
                        disabled={taken}
                        checked={slot === id}
                        onChange={() => setSlot(id)}
                      />
                      <span>{t}</span>
                    </label>
                  );
                })}
              </div>
            ))}
          </fieldset>
          <fieldset className={s.places}>
            <legend>Where?</legend>
            <div className={s.words}>
              {PLACES.map((p) => (
                <label key={p.id}>
                  <input
                    type="radio"
                    name="place"
                    checked={place === p.id}
                    onChange={() => setPlace(p.id)}
                  />
                  <span>{p.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className={s.fields}>
            <label>
              Your name
              <input value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} />
            </label>
            <label>
              Phone
              <input
                type="tel"
                value={phone}
                autoComplete="tel"
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>
          </div>
          <button type="submit" className={s.button}>
            Book {day} at {time}
          </button>
          <p className={s.hint} role="alert">
            {hint}
          </p>
        </form>
      )}
    </section>
  );
}
