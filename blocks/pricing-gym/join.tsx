"use client";

import { type FormEvent, useState } from "react";
import { useChoice } from "./choice";
import { type PassId, passes, pounds, rates, table } from "./passes";
import s from "./pricing-gym.module.css";

const mondays = ["Monday 4 January", "Monday 11 January", "Monday 18 January"];

export function Join() {
  const { rate, pass, pick } = useChoice();
  const [name, setName] = useState("");
  const [mail, setMail] = useState("");
  const [day, setDay] = useState(mondays[0]);
  const [wrong, setWrong] = useState<"" | "name" | "mail">("");
  const [done, setDone] = useState(false);
  const t = table[rate];
  const today: Record<PassId, number> = { book: t.book, monthly: t.month, yearly: t.year };
  const passName = passes.find((p) => p.id === pass)?.name;

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) setWrong("name");
    else if (!/^\S+@\S+\.\S+$/.test(mail)) setWrong("mail");
    else {
      setWrong("");
      setDone(true);
    }
  };

  return (
    <section className={s.join} id="join" aria-labelledby="join-title">
      <h2 id="join-title">Start on a Monday</h2>
      {done ? (
        <div className={s.done} role="status">
          <p>
            See you on {day}, {name.trim().split(" ")[0]}.
          </p>
          <p>
            Your pass: {passName}, {pounds(today[pass])}. Pay at the desk on your first day, and
            come ten minutes early for a look round.
          </p>
          <button type="button" onClick={() => setDone(false)}>
            Change something
          </button>
        </div>
      ) : (
        <form onSubmit={send} noValidate>
          <fieldset className={s.choose}>
            <legend>Pass</legend>
            {passes.map((p) => (
              <label key={p.id}>
                <input
                  type="radio"
                  name="gym-pass"
                  checked={pass === p.id}
                  onChange={() => pick(p.id)}
                />
                <span>
                  {p.name} <b>{pounds(today[p.id])}</b>
                </span>
              </label>
            ))}
            <p>
              Prices for: {rates.find((r) => r.id === rate)?.name.toLowerCase()}.{" "}
              <a href="#top">Change</a>
            </p>
          </fieldset>
          <div className={s.fields}>
            <label>
              <span>Your name</span>
              <input
                value={name}
                autoComplete="name"
                aria-invalid={wrong === "name"}
                aria-describedby={wrong === "name" ? "join-wrong" : undefined}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              <span>Email</span>
              <input
                type="email"
                value={mail}
                autoComplete="email"
                aria-invalid={wrong === "mail"}
                aria-describedby={wrong === "mail" ? "join-wrong" : undefined}
                onChange={(e) => setMail(e.target.value)}
              />
            </label>
            <label>
              <span>First day</span>
              <select value={day} onChange={(e) => setDay(e.target.value)}>
                {mondays.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
            <button type="submit">Save my place</button>
            <p id="join-wrong" className={s.note} role="status" data-wrong={!!wrong}>
              {wrong === "name"
                ? "Write your name, so we know who to expect."
                : wrong === "mail"
                  ? "This needs a full email address, such as sam@post.example."
                  : "Nothing to pay now. You pay at the desk."}
            </p>
          </div>
        </form>
      )}
    </section>
  );
}
