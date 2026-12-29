"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { MIN_DAYS, monthly, PLACES, pounds, ROOMS, roomOf, WEEK } from "./data";
import s from "./nursery-day.module.css";
import { usePlan } from "./shell";

const SLOTS = ["Tuesday 9:45", "Tuesday 15:30", "Thursday 9:45", "Thursday 15:30"];

export function Visit() {
  const { room, days, setRoom } = usePlan();
  const [month, setMonth] = useState("March");
  const [slot, setSlot] = useState("Tuesday 9:45");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [hint, setHint] = useState<"" | "name" | "contact">("");
  const [sent, setSent] = useState(false);
  const thanks = useRef<HTMLHeadingElement>(null);
  const nameBox = useRef<HTMLInputElement>(null);
  const contactBox = useRef<HTMLInputElement>(null);

  const picked = roomOf(room);
  const index = ROOMS.findIndex((r) => r.id === room);
  const free = PLACES.find((p) => p.month === month)?.free[index] ?? 0;

  useEffect(() => {
    if (sent) thanks.current?.focus();
  }, [sent]);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setHint("name");
      nameBox.current?.focus();
      return;
    }
    const isMail = /^\S+@\S+\.\S+$/.test(contact.trim());
    const isPhone = contact.replace(/\D/g, "").length >= 9;
    if (!isMail && !isPhone) {
      setHint("contact");
      contactBox.current?.focus();
      return;
    }
    setHint("");
    setSent(true);
  }

  return (
    <section className={s.visit} id="visit" aria-labelledby="nd-visit">
      <div className={s.places}>
        <h2 id="nd-visit">Free places, month by month</h2>
        <p>Full-week places for a start in that month. Pick one and it goes on your request.</p>
        <table>
          <thead>
            <tr>
              <th scope="col">Start in</th>
              {ROOMS.map((r) => (
                <th scope="col" key={r.id}>
                  {r.age}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PLACES.map((p) => (
              <tr key={p.month}>
                <th scope="row">{p.month}</th>
                {ROOMS.map((r, i) => (
                  <td key={r.id}>
                    {p.free[i] ? (
                      <button
                        type="button"
                        aria-pressed={month === p.month && room === r.id}
                        aria-label={`${r.age}, ${p.month}, ${p.free[i]} free`}
                        onClick={() => {
                          setMonth(p.month);
                          setRoom(r.id);
                          setSent(false);
                        }}
                      >
                        {p.free[i]}
                      </button>
                    ) : (
                      <span>full</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={s.request}>
        {sent ? (
          <div className={s.sent}>
            <h3 ref={thanks} tabIndex={-1}>
              Thank you, {name.trim().split(" ")[0]}
            </h3>
            <p>
              We have you down for {slot}. Solveig will write or ring within one working day to
              agree the date. Bring your child, and socks you do not mind getting sandy.
            </p>
            <button type="button" className={s.plain} onClick={() => setSent(false)}>
              Change something
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <h3>Come and look, on your knees if you like</h3>
            <p className={s.summary} aria-live="polite">
              {picked.name}, {picked.age.toLowerCase()}, from {month}
              {free === 0 && ", waiting list"}.
              {days.length >= MIN_DAYS && (
                <>
                  {" "}
                  {days.map((d) => WEEK[d]?.slice(0, 3)).join(", ")},{" "}
                  {pounds(monthly(picked.day, days.length))} a month.
                </>
              )}
            </p>
            <fieldset>
              <legend>When suits you?</legend>
              {SLOTS.map((t) => (
                <label key={t}>
                  <input
                    type="radio"
                    name="nd-slot"
                    checked={slot === t}
                    onChange={() => setSlot(t)}
                  />
                  <span>{t}</span>
                </label>
              ))}
            </fieldset>
            <label className={s.field}>
              Your name
              <input
                ref={nameBox}
                value={name}
                autoComplete="name"
                maxLength={60}
                aria-invalid={hint === "name"}
                aria-describedby="nd-hint"
                onChange={(e) => {
                  setName(e.target.value);
                  setHint("");
                }}
              />
            </label>
            <label className={s.field}>
              Email or phone
              <input
                ref={contactBox}
                value={contact}
                autoComplete="email"
                maxLength={80}
                aria-invalid={hint === "contact"}
                aria-describedby="nd-hint"
                onChange={(e) => {
                  setContact(e.target.value);
                  setHint("");
                }}
              />
            </label>
            <p className={s.hint} id="nd-hint" role="alert">
              {hint === "name" && "Please tell us your name."}
              {hint === "contact" && "Please add an email or a phone number we can answer."}
            </p>
            <button type="submit" className={s.button}>
              Send the request
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
