"use client";

import { Check } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./apartment-building.module.css";
import { floorNames, freeFlats } from "./flats";
import { useFlat } from "./home";

const people = [
  {
    id: "noor",
    name: "Noor Haddad",
    initials: "NH",
    role: "Flats and prices",
    text: "Knows every plan by heart.",
  },
  {
    id: "callum",
    name: "Callum Reyes",
    initials: "CR",
    role: "Site manager",
    text: "Ask about walls, noise and dates.",
  },
  {
    id: "sunniva",
    name: "Sunniva Berg",
    initials: "SB",
    role: "Contracts",
    text: "Explains the lease in plain words.",
  },
];
const days = [
  {
    id: "14",
    day: "Thu",
    date: "14 January",
    times: ["10.00", "13.30", "16.00"],
    gone: ["13.30"],
    who: ["noor", "callum"],
  },
  {
    id: "16",
    day: "Sat",
    date: "16 January",
    times: ["10.00", "11.30", "13.00"],
    gone: ["10.00"],
    who: ["noor", "sunniva"],
  },
  {
    id: "19",
    day: "Tue",
    date: "19 January",
    times: ["12.00", "15.00", "17.00"],
    gone: [],
    who: ["callum", "sunniva"],
  },
  {
    id: "23",
    day: "Sat",
    date: "23 January",
    times: ["10.00", "11.30", "13.00"],
    gone: ["11.30"],
    who: ["noor", "callum"],
  },
];
const fullDay: Record<string, string> = { Thu: "Thursday", Sat: "Saturday", Tue: "Tuesday" };

export function Visit() {
  const { flat, pick } = useFlat();
  const [dayId, setDay] = useState("16");
  const [time, setTime] = useState("11.30");
  const [who, setWho] = useState("noor");
  const [done, setDone] = useState(false);
  const result = useRef<HTMLDivElement>(null);
  const day = days.find((d) => d.id === dayId) ?? days[0];
  const person = people.find((p) => p.id === who) ?? people[0];
  const wanted = flat.status === "free" ? flat : freeFlats[0];

  useEffect(() => {
    if (done) result.current?.focus();
  }, [done]);

  function changeDay(id: string) {
    const next = days.find((d) => d.id === id) ?? days[0];
    setDay(id);
    if (!next.times.includes(time) || next.gone.includes(time))
      setTime(next.times.find((t) => !next.gone.includes(t)) ?? "");
    if (!next.who.includes(who)) setWho(next.who[0]);
  }
  function send(e: FormEvent) {
    e.preventDefault();
    if (flat.id !== wanted.id) pick(wanted.id);
    setDone(true);
  }

  return (
    <section className={s.visit} id="visit" aria-labelledby="visit-title">
      <div className={s.people}>
        <h2 id="visit-title">Come and stand in it</h2>
        <p>
          The floors are in and the stairs are safe. A visit takes forty minutes. We bring helmets
          and boots, you bring questions.
        </p>
        <ul>
          {people.map((p) => (
            <li key={p.id} data-on={!done && p.id === who}>
              <span aria-hidden="true">{p.initials}</span>
              <div>
                <h3>{p.name}</h3>
                <p>
                  {p.role}. {p.text}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      {done ? (
        <div className={s.done} ref={result} tabIndex={-1} role="status">
          <Check aria-hidden />
          <h3>
            {fullDay[day.day]} {day.date}, {time}
          </h3>
          <p>
            {person.name} will meet you at the site gate, Mulberry Row 8, and take you up to flat{" "}
            {wanted.id} on the {floorNames[wanted.floor].toLowerCase()} floor.
          </p>
          <button type="button" className={s.button} onClick={() => setDone(false)}>
            Change the visit
          </button>
        </div>
      ) : (
        <form className={s.form} onSubmit={send}>
          <label className={s.field}>
            <span>Flat</span>
            <select value={wanted.id} onChange={(e) => pick(Number(e.target.value))}>
              {freeFlats.map((f) => (
                <option key={f.id} value={f.id}>
                  Flat {f.id}, {floorNames[f.floor].toLowerCase()} floor,{" "}
                  {f.kind.name.toLowerCase()}
                </option>
              ))}
            </select>
          </label>
          <fieldset className={s.choice}>
            <legend>Day</legend>
            {days.map((d) => (
              <label key={d.id}>
                <input
                  type="radio"
                  name="day"
                  checked={d.id === dayId}
                  onChange={() => changeDay(d.id)}
                />
                <span>
                  <b>{d.day}</b> {d.date.replace("January", "Jan")}
                </span>
              </label>
            ))}
          </fieldset>
          <fieldset className={s.choice}>
            <legend>Time</legend>
            {day.times.map((t) => (
              <label key={t}>
                <input
                  type="radio"
                  name="time"
                  checked={t === time}
                  disabled={day.gone.includes(t)}
                  onChange={() => setTime(t)}
                />
                <span>{t}</span>
              </label>
            ))}
          </fieldset>
          <fieldset className={s.choice}>
            <legend>With</legend>
            {people
              .filter((p) => day.who.includes(p.id))
              .map((p) => (
                <label key={p.id}>
                  <input
                    type="radio"
                    name="who"
                    checked={p.id === who}
                    onChange={() => setWho(p.id)}
                  />
                  <span>{p.name}</span>
                </label>
              ))}
          </fieldset>
          <div className={s.pair}>
            <label className={s.field}>
              <span>Your name</span>
              <input name="name" autoComplete="name" required />
            </label>
            <label className={s.field}>
              <span>Email</span>
              <input name="email" type="email" autoComplete="email" required />
            </label>
          </div>
          <button type="submit" className={s.button}>
            Book {day.day} {day.date.replace("January", "Jan")}, {time}
          </button>
        </form>
      )}
    </section>
  );
}
