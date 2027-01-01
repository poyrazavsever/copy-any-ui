"use client";

import { Check } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { DAYS } from "./data";
import s from "./house-listing.module.css";

const LIST = new Intl.ListFormat("en-GB");

export function Visit() {
  const [slot, setSlot] = useState("");
  const [name, setName] = useState("");
  const [mail, setMail] = useState("");
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState(false);
  const said = useRef<HTMLHeadingElement>(null);
  const [dayId, hour] = slot.split(" ");
  const day = DAYS.find((d) => d.id === dayId);
  const wrong = {
    slot: !slot,
    name: !name.trim(),
    mail: !/^\S+@\S+\.\S+$/.test(mail.trim()),
  };
  const missing = [
    wrong.slot && "an hour",
    wrong.name && "your name",
    wrong.mail && "a full email address",
  ].filter((m) => typeof m === "string");

  useEffect(() => {
    if (done) said.current?.focus({ preventScroll: false });
  }, [done]);

  const send = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!missing.length) setDone(true);
  };

  if (done && day) {
    return (
      <section id="visit" className={s.visit}>
        <div className={s.done}>
          <Check size={36} aria-hidden="true" />
          <h2 ref={said} tabIndex={-1}>
            See you on {day.name} at {hour}, {name.trim()}.
          </h2>
          <p>
            {day.date}, 3 Millrace. We will write to {mail.trim()} with where to park. Bring boots
            if you want to see the pond up close.
          </p>
          <button type="button" className={s.quiet} onClick={() => setDone(false)}>
            Choose another hour
          </button>
        </div>
      </section>
    );
  }

  return (
    <section id="visit" className={s.visit}>
      <h2>Come and see it</h2>
      <p className={s.visitLead}>
        Forty minutes, one party at a time. We let you in, then we sit in the garden.
      </p>
      <form onSubmit={send} noValidate>
        <div className={s.days}>
          {DAYS.map((d) => (
            <fieldset key={d.id}>
              <legend>
                {d.name} <span>{d.date}</span>
              </legend>
              {d.hours.map(([h, free]) => (
                <label key={h} className={s.hour}>
                  <input
                    type="radio"
                    name="slot"
                    value={`${d.id} ${h}`}
                    checked={slot === `${d.id} ${h}`}
                    disabled={!free}
                    onChange={(e) => setSlot(e.target.value)}
                  />
                  <span>
                    {free ? h : <s>{h}</s>}
                    {free ? null : <small>taken</small>}
                  </span>
                </label>
              ))}
            </fieldset>
          ))}
        </div>
        <div className={s.who}>
          <label>
            Your name
            <input
              value={name}
              autoComplete="name"
              aria-invalid={tried && wrong.name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={mail}
              autoComplete="email"
              aria-invalid={tried && wrong.mail}
              onChange={(e) => setMail(e.target.value)}
            />
          </label>
          <button type="submit" className={s.book}>
            {day ? `Visit on ${day.name} at ${hour}` : "Book a visit"}
          </button>
          <p role="alert" className={s.error}>
            {tried && missing.length ? `We still need ${LIST.format(missing)}.` : ""}
          </p>
        </div>
      </form>
    </section>
  );
}
