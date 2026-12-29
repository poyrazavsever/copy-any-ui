"use client";

import { type FormEvent, useRef, useState } from "react";
import s from "./taxi-local.module.css";

const SHELF = [
  { what: "One grey glove, child’s size", where: "Car 3, Monday" },
  { what: "Reading glasses in a green case", where: "Car 1, Monday" },
  { what: "Umbrella with a duck handle", where: "Car 6, Tuesday" },
  { what: "Library book, due on the 14th", where: "Car 2, Wednesday" },
  { what: "Left trainer, size 9", where: "Car 5, Friday night" },
];

export function Lost() {
  const [what, setWhat] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const contact = useRef<HTMLInputElement>(null);

  const mine = (item: string) => {
    setSent(null);
    setWhat(item);
    // After the form is back on the page.
    requestAnimationFrame(() => contact.current?.focus());
  };
  const send = (e: FormEvent) => {
    e.preventDefault();
    setSent(what.trim());
    setWhat("");
  };

  return (
    <section className={s.lost} id="lost" aria-labelledby="lost-title">
      <div className={s.shelf}>
        <h2 id="lost-title">Left something on the back seat?</h2>
        <ul>
          {SHELF.map((i) => (
            <li key={i.what}>
              <p>
                <b>{i.what}</b>
                {i.where}
              </p>
              <button type="button" className={s.plain} onClick={() => mine(i.what)}>
                Mine<span className={s.srOnly}>: {i.what}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {sent === null ? (
        <form className={s.lostForm} onSubmit={send}>
          <label className={s.field}>
            <span>What is it?</span>
            <input
              value={what}
              onChange={(e) => setWhat(e.target.value)}
              name="item"
              required
              pattern=".*\S.*"
            />
          </label>
          <label className={s.field}>
            <span>Which day was the ride?</span>
            <select name="day" defaultValue="Today">
              {["Today", "Yesterday", "This week", "Longer ago"].map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
          <label className={s.field}>
            <span>Phone or email</span>
            <input ref={contact} name="contact" required autoComplete="email" pattern=".*\S.*" />
          </label>
          <button type="submit" className={s.dark}>
            Ask the drivers
          </button>
          <p>We keep things for three months. In town we bring them back on the next free ride.</p>
        </form>
      ) : (
        <div className={s.lostForm} role="status">
          <h3>{sent}</h3>
          <p>
            Noted. All drivers on shift look under their seats, and we answer today, found or not.
          </p>
          <button type="button" className={s.dark} onClick={() => setSent(null)}>
            Something else too
          </button>
        </div>
      )}
    </section>
  );
}
