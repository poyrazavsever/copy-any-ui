"use client";

import { type FormEvent, useState } from "react";
import { bill, pounds, systems } from "./plan";
import { usePlan } from "./plan-state";
import s from "./pricing-home-cover.module.css";

export function Begin() {
  const { plan } = usePlan();
  const [code, setCode] = useState("");
  const [mail, setMail] = useState("");
  const [wrong, setWrong] = useState<"" | "plan" | "code" | "mail">("");
  const [done, setDone] = useState(false);
  const { total } = bill(plan);
  const names = systems.filter((x) => plan.on.includes(x.id)).map((x) => x.name.toLowerCase());
  const list = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!names.length) setWrong("plan");
    else if (!/^[a-z]{1,2}\d[a-z\d]?\s*\d[a-z]{2}$/i.test(code.trim())) setWrong("code");
    else if (!/^\S+@\S+\.\S+$/.test(mail)) setWrong("mail");
    else {
      setWrong("");
      setDone(true);
    }
  };
  const notes = {
    "": "You read the full terms before you agree to anything.",
    plan: "Your plan is empty. Choose a part of the house first.",
    code: "Write a full postcode, such as ZZ9 4QT.",
    mail: "Write a full email address, such as sam@post.example.",
  };

  return (
    <section className={s.begin} id="begin" aria-labelledby="begin-title">
      <div>
        <h2 id="begin-title">
          {names.length ? `${pounds(total)} ${plan.yearly ? "a year" : "a month"}` : "No plan yet"}
        </h2>
        <p>
          {names.length
            ? `For your ${list}.`
            : "Go back to the house and tap what we should look after."}{" "}
          <a href="#top">Change it</a>
        </p>
      </div>
      {done ? (
        <div className={s.done} role="status">
          <p>Thank you. Your plan is on its way to {mail}.</p>
          <p>It holds the price, the terms and a button to say yes. Nothing has started yet.</p>
          <button type="button" onClick={() => setDone(false)}>
            Send it again
          </button>
        </div>
      ) : (
        <form onSubmit={send} noValidate>
          <label>
            <span>Postcode</span>
            <input
              value={code}
              autoComplete="postal-code"
              aria-invalid={wrong === "code"}
              aria-describedby="begin-note"
              onChange={(e) => setCode(e.target.value)}
            />
          </label>
          <label>
            <span>Email</span>
            <input
              type="email"
              value={mail}
              autoComplete="email"
              aria-invalid={wrong === "mail"}
              aria-describedby="begin-note"
              onChange={(e) => setMail(e.target.value)}
            />
          </label>
          <button className={s.button} type="submit">
            Send me the plan
          </button>
          <p id="begin-note" role="status" data-wrong={!!wrong}>
            {notes[wrong]}
          </p>
        </form>
      )}
    </section>
  );
}
