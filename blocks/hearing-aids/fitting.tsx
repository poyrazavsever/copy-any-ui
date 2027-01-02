"use client";

import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import { useChoice } from "./choice";
import { FITTING, pounds, SHOPS, TONES, total } from "./data";
import s from "./hearing-aids.module.css";

const TIMES = ["Morning", "Afternoon", "Either"];

export function Fitting() {
  const { tone, ears, extras } = useChoice();
  const [shop, setShop] = useState(SHOPS[0].id);
  const [time, setTime] = useState(TIMES[0]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const done = useRef<HTMLDivElement>(null);
  const nameField = useRef<HTMLInputElement>(null);
  const phoneField = useRef<HTMLInputElement>(null);

  const where = SHOPS.find((p) => p.id === shop) ?? SHOPS[0];
  const atHome = extras.includes("home");
  const noName = name.trim().length < 2;
  const noPhone = phone.replace(/\D/g, "").length < 10;
  const colour = TONES.find((t) => t.id === tone)?.name ?? "";

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (noName) nameField.current?.focus();
    else if (noPhone) phoneField.current?.focus();
    else setSent(true);
  };

  return (
    <section className={s.fitting} id="fitting" aria-labelledby="fitting-title">
      <h2 id="fitting-title">An hour, start to finish</h2>
      <ol className={s.steps}>
        {FITTING.map((f) => (
          <li key={f.name} style={{ "--min": f.minutes } as CSSProperties}>
            <span>{f.minutes} min</span>
            <h3>{f.name}</h3>
            <p>{f.text}</p>
          </li>
        ))}
      </ol>
      <div className={s.booking}>
        <div className={s.bookingText}>
          <h3>Ask for a time</h3>
          <p>
            We ring you back within one working day to agree the day. Nothing to pay until you
            decide to take a pair home.
          </p>
          <p>
            Rather talk now? <a href="tel:01632960284">01632 960284</a>
          </p>
        </div>
        {sent ? (
          <div className={s.sent} ref={done} tabIndex={-1} role="status">
            <h3>Thank you, {name.trim().split(/\s+/)[0]}.</h3>
            <p>
              We will ring {phone.trim()} to agree{" "}
              {time === "Either"
                ? "a time"
                : `${time === "Morning" ? "a morning" : "an afternoon"}`}{" "}
              {atHome
                ? `at your home, from our ${where.name} shop`
                : `at ${where.street}, ${where.name}`}
              . Bring someone whose voice you know well.
            </p>
            <button type="button" className={s.textLink} onClick={() => setSent(false)}>
              Change something
            </button>
          </div>
        ) : (
          <form className={s.form} onSubmit={submit} noValidate>
            <fieldset className={s.choices}>
              <legend>{atHome ? "Nearest shop, we come to you" : "Shop"}</legend>
              {SHOPS.map((p) => (
                <label key={p.id}>
                  <input
                    type="radio"
                    name="shop"
                    checked={shop === p.id}
                    onChange={() => setShop(p.id)}
                  />
                  <span>{p.name}</span>
                </label>
              ))}
            </fieldset>
            <fieldset className={s.choices}>
              <legend>Time of day</legend>
              {TIMES.map((t) => (
                <label key={t}>
                  <input
                    type="radio"
                    name="time"
                    checked={time === t}
                    onChange={() => setTime(t)}
                  />
                  <span>{t}</span>
                </label>
              ))}
            </fieldset>
            <div className={s.field}>
              <label htmlFor="fit-name">Your name</label>
              <input
                id="fit-name"
                ref={nameField}
                autoComplete="name"
                value={name}
                aria-invalid={tried && noName}
                aria-describedby="fit-name-error"
                onChange={(e) => setName(e.target.value)}
              />
              <p id="fit-name-error">{tried && noName ? "Please tell us your name." : ""}</p>
            </div>
            <div className={s.field}>
              <label htmlFor="fit-phone">Phone</label>
              <input
                id="fit-phone"
                ref={phoneField}
                type="tel"
                autoComplete="tel"
                value={phone}
                aria-invalid={tried && noPhone}
                aria-describedby="fit-phone-error"
                onChange={(e) => setPhone(e.target.value)}
              />
              <p id="fit-phone-error">
                {tried && noPhone ? "We need a full number to ring you back." : ""}
              </p>
            </div>
            <div className={s.formEnd}>
              <button type="submit" className={s.button}>
                Ask for a time
              </button>
              <p>
                To try: {ears === "both" ? "both ears" : "one ear"} in {colour},{" "}
                {pounds(total(ears, extras))} if you keep {ears === "both" ? "them" : "it"}
              </p>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
