"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { type Slot, slotsFrom } from "./duty";
import s from "./pharmacy-duty.module.css";
import { useTime } from "./time";

const WAYS = [
  { id: "paper", label: "On paper", bring: "Bring the paper prescription with you." },
  { id: "sent", label: "Sent by my surgery", bring: "We look for it under your name." },
  { id: "repeat", label: "It is a repeat", bring: "We check it with your surgery first." },
];

/** A made-up reference, the same for the same name and time. */
const reference = (name: string, key: number) => {
  let n = key;
  for (const letter of name.trim().toLowerCase()) n = (n * 31 + letter.charCodeAt(0)) % 9000;
  return `VEN ${1000 + n}`;
};

type Done = { ref: string; name: string; slot: Slot; bring: string };

export function Prescription() {
  const { day, min } = useTime();
  const slots = slotsFrom(day, min);
  const [name, setName] = useState("");
  const [way, setWay] = useState("paper");
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const slip = useRef<HTMLDivElement>(null);
  const slot = slots.find((x) => x.key === picked) ?? slots[0];

  useEffect(() => {
    if (done) slip.current?.focus();
  }, [done]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!slot || !name.trim()) return;
    setDone({
      ref: reference(name, slot.key),
      name: name.trim(),
      slot,
      bring: WAYS.find((x) => x.id === way)?.bring ?? "",
    });
  };

  return (
    <section className={s.prescription} id="prescription" aria-labelledby="prescription-title">
      <div className={s.inner}>
        <h2 id="prescription-title">Tell us before you come, and wait less</h2>
        {done ? (
          <div className={s.slip} ref={slip} tabIndex={-1} role="status">
            <p>Reserved for {done.name}</p>
            <p className={s.ref}>{done.ref}</p>
            <p className={s.when}>
              {done.slot.label}, {done.slot.time}
              {done.slot.night ? ", at the night hatch" : ", at the counter"}
            </p>
            <p>
              {done.bring} We will ask for your name and address. If something is missing or needs a
              check, the pharmacist tells you when you arrive.
            </p>
            <button type="button" onClick={() => setDone(null)}>
              Change it
            </button>
          </div>
        ) : (
          <form className={s.form} onSubmit={submit}>
            <label className={s.field}>
              <span>Name on the prescription</span>
              <input
                type="text"
                required
                autoComplete="name"
                maxLength={60}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <fieldset className={s.ways}>
              <legend>Your prescription</legend>
              {WAYS.map((x) => (
                <label key={x.id}>
                  <input
                    type="radio"
                    name="way"
                    value={x.id}
                    checked={way === x.id}
                    onChange={() => setWay(x.id)}
                  />
                  <span>{x.label}</span>
                </label>
              ))}
            </fieldset>
            <fieldset className={s.slots}>
              <legend>Pick it up</legend>
              {slots.map((x) => (
                <label key={x.key} data-night={x.night || undefined}>
                  <input
                    type="radio"
                    name="slot"
                    value={x.key}
                    checked={slot?.key === x.key}
                    onChange={() => setPicked(x.key)}
                  />
                  <span>
                    <small>{x.label}</small>
                    <b>{x.time}</b>
                    <small>{x.night ? "Night hatch" : "Counter"}</small>
                  </span>
                </label>
              ))}
            </fieldset>
            <button type="submit" className={s.submit}>
              Reserve for {slot?.label.toLowerCase().replace(/^(\w+day)$/, (d) => dayCase(d))},{" "}
              {slot?.time}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

/** "today" stays small, weekdays keep their capital. */
const dayCase = (d: string) => (d === "today" ? d : d.charAt(0).toUpperCase() + d.slice(1));
