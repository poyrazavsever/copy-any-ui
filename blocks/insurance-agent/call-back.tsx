"use client";

import { type FormEvent, useRef, useState } from "react";
import { DAYS, TAKEN, TOPICS, type Topic } from "./data";
import s from "./insurance-agent.module.css";
import { useTopic } from "./topic";

const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
const clock = (h: number) => `${h}:00`;

export function CallBack() {
  const { topic, setTopic } = useTopic();
  const [slot, setSlot] = useState<{ day: string; hour: number } | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<"" | "slot" | "name" | "phone">("");
  const [sent, setSent] = useState(false);
  const done = useRef<HTMLDivElement>(null);
  const week = useRef<HTMLTableElement>(null);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const wrong = !slot
      ? "slot"
      : !name.trim()
        ? "name"
        : phone.replace(/\D/g, "").length < 10
          ? "phone"
          : "";
    setError(wrong);
    if (wrong === "slot") {
      week.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();
      week.current?.scrollIntoView({ block: "center" });
    } else if (wrong) {
      (form.elements.namedItem(wrong) as HTMLInputElement).focus();
    } else {
      setSent(true);
      requestAnimationFrame(() => done.current?.focus());
    }
  };

  return (
    <section className={s.call} id="call" aria-labelledby="call-title">
      <div className={s.callHead}>
        <h2 id="call-title">When shall we ring you?</h2>
        <p>
          These are our office hours. Pick a free one and Femke Quist or Yusuf Amari will call. It
          takes about fifteen minutes and costs nothing.
        </p>
      </div>

      <table className={s.week} ref={week}>
        <caption className={s.hide}>Office hours, with free times to be called</caption>
        <thead>
          <tr>
            <td />
            {DAYS.map((d) => (
              <th key={d.id} scope="col" aria-label={d.id}>
                {d.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {HOURS.map((h) => (
            <tr key={h}>
              <th scope="row">{clock(h)}</th>
              {DAYS.map((d) => {
                if (h < d.from || h >= d.to)
                  return (
                    <td key={d.id}>
                      <span className={s.hide}>Closed</span>
                    </td>
                  );
                const on = slot?.day === d.id && slot.hour === h;
                const taken = TAKEN.includes(`${d.id} ${h}`);
                return (
                  <td key={d.id}>
                    <button
                      type="button"
                      disabled={taken || sent}
                      data-taken={taken || undefined}
                      aria-pressed={on}
                      aria-label={`${d.id} ${clock(h)}${taken ? ", taken" : ""}`}
                      onClick={() => {
                        setSlot({ day: d.id, hour: h });
                        if (error === "slot") setError("");
                      }}
                    >
                      {taken ? "" : h}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {sent && slot ? (
        <div className={s.sent} ref={done} tabIndex={-1} role="status">
          <h3>
            {slot.day}, {clock(slot.hour)}. It is in the book.
          </h3>
          <p>
            Thank you, {name.trim()}. We will ring {phone.trim()} about “{topic.toLowerCase()}”.
            Have your policy near the phone if you can find it.
          </p>
          <button type="button" className={s.button} onClick={() => setSent(false)}>
            Change something
          </button>
        </div>
      ) : (
        <form className={s.form} onSubmit={submit} noValidate>
          <p className={s.chosen} aria-live="polite">
            {slot ? `${slot.day}, ${clock(slot.hour)}` : "No time picked yet"}
          </p>
          {error === "slot" && <p className={s.error}>Pick a free hour in the table first.</p>}
          <label>
            Your name
            <input
              name="name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={error === "name"}
              aria-describedby={error === "name" ? "name-error" : undefined}
            />
          </label>
          {error === "name" && (
            <p className={s.error} id="name-error">
              Tell us who to ask for.
            </p>
          )}
          <label>
            Phone number
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              aria-invalid={error === "phone"}
              aria-describedby={error === "phone" ? "phone-error" : undefined}
            />
          </label>
          {error === "phone" && (
            <p className={s.error} id="phone-error">
              That number looks too short.
            </p>
          )}
          <label>
            It is about
            <select value={topic} onChange={(e) => setTopic(e.target.value as Topic)}>
              {TOPICS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <button type="submit" className={s.button}>
            Ring me then
          </button>
          <p className={s.small}>We use your number for this call only.</p>
        </form>
      )}
    </section>
  );
}
