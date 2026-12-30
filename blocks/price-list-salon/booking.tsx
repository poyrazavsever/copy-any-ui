"use client";

import { X } from "lucide-react";
import { type FormEvent, type RefObject, useState } from "react";
import s from "./price-list-salon.module.css";
import { dayMinutes, days, spell } from "./services";

type Line = { id: string; name: string; price: number; minutes: number };

export function Booking({
  ref,
  chosen,
  length,
  student,
  total,
  minutes,
  onRemove,
  onDone,
}: {
  ref: RefObject<HTMLDialogElement | null>;
  chosen: readonly Line[];
  length: string;
  student: boolean;
  total: number;
  minutes: number;
  onRemove: (id: string) => void;
  onDone: () => void;
}) {
  const [day, setDay] = useState("wed");
  const [part, setPart] = useState("Morning");
  const [sent, setSent] = useState<{ name: string; phone: string } | null>(null);

  const open = days.filter((x) => !student || x.student);
  const on = open.find((x) => x.id === day) ?? open[0];

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setSent({ name: String(data.get("name")).trim(), phone: String(data.get("phone")).trim() });
  };

  return (
    <dialog
      aria-labelledby="visit-title"
      className={s.dialog}
      onClose={() => {
        if (sent) onDone();
        setSent(null);
      }}
      ref={ref}
    >
      <div className={s.sheetTop}>
        <h3 id="visit-title" tabIndex={-1}>
          {sent ? `Thank you, ${sent.name}` : "Your visit"}
        </h3>
        <button aria-label="Close" onClick={() => ref.current?.close()} type="button">
          <X aria-hidden="true" size={24} strokeWidth={1.75} />
        </button>
      </div>

      {sent ? (
        <div className={s.sent} role="status">
          <p>
            We will ring {sent.phone} with a time for {on.name} {part.toLowerCase()}. Your visit is
            booked once we have spoken.
          </p>
          <p>
            £{total}, about {spell(minutes)}. You pay at the salon.
          </p>
          <button className={s.send} onClick={() => ref.current?.close()} type="button">
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={submit}>
          <ul className={s.lines}>
            {chosen.map((x) => (
              <li key={x.id}>
                <span>{x.name}</span>
                <span>£{x.price}</span>
                <button
                  aria-label={`Remove ${x.name}`}
                  onClick={() => {
                    onRemove(x.id);
                    if (chosen.length === 1) ref.current?.close();
                    else document.getElementById("visit-title")?.focus();
                  }}
                  type="button"
                >
                  <X aria-hidden="true" size={18} strokeWidth={1.75} />
                </button>
              </li>
            ))}
            <li className={s.linesSum}>
              <span>
                {length[0].toUpperCase() + length.slice(1)} hair{student && ", student price"},
                about {spell(minutes)}
              </span>
              <span>£{total}</span>
            </li>
          </ul>
          {minutes > dayMinutes && (
            <p className={s.tooLong}>
              That is more than one day in the chair. We will ring you to split it over two visits.
            </p>
          )}

          <fieldset className={s.choice}>
            <legend>Day{student && <small> Student days</small>}</legend>
            {open.map((x) => (
              <label className={s.pick} key={x.id}>
                <input
                  checked={x.id === on.id}
                  className={s.hidden}
                  name="day"
                  onChange={() => setDay(x.id)}
                  type="radio"
                  value={x.id}
                />
                <span>
                  <span aria-hidden="true">{x.name.slice(0, 3)}</span>
                  <span className={s.hidden}>{x.name}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <fieldset className={s.choice}>
            <legend>Start</legend>
            {["Morning", "Afternoon"].map((x) => (
              <label className={s.pick} key={x}>
                <input
                  checked={part === x}
                  className={s.hidden}
                  name="part"
                  onChange={() => setPart(x)}
                  type="radio"
                  value={x}
                />
                <span>{x}</span>
              </label>
            ))}
          </fieldset>
          <label className={s.field}>
            Name
            <input
              className={s.entry}
              autoComplete="name"
              maxLength={60}
              name="name"
              pattern=".*\S.*"
              required
            />
          </label>
          <label className={s.field}>
            Phone
            <input
              className={s.entry}
              autoComplete="tel"
              maxLength={24}
              name="phone"
              pattern="[0-9+ ]{7,}"
              required
              title="Numbers and spaces only"
              type="tel"
            />
          </label>
          <button className={s.send} type="submit">
            Ask for this time
          </button>
        </form>
      )}
    </dialog>
  );
}
