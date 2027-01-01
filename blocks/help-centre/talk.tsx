"use client";

import { type FormEvent, useState } from "react";
import { PHONE, WAYS, type Way } from "./answers";
import s from "./help-centre.module.css";
import { suggest } from "./search";

type Fields = { name: string; mail: string; message: string };

const EMPTY: Fields = { name: "", mail: "", message: "" };

function check({ name, mail, message }: Fields): Partial<Fields> {
  const wrong: Partial<Fields> = {};
  if (!name.trim()) wrong.name = "Tell us what to call you.";
  if (!/^\S+@\S+\.\S{2,}$/.test(mail.trim()))
    wrong.mail = "We need a full email address to answer.";
  if (message.trim().length < 12) wrong.message = "A little more, please. One sentence is enough.";
  return wrong;
}

function WriteForm() {
  const [fields, setFields] = useState(EMPTY);
  const [wrong, setWrong] = useState<Partial<Fields>>({});
  const [sentTo, setSentTo] = useState("");
  const found = suggest(fields.message);

  const set = (key: keyof Fields) => (event: { target: { value: string } }) => {
    setFields({ ...fields, [key]: event.target.value });
    setWrong({ ...wrong, [key]: undefined });
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problems = check(fields);
    setWrong(problems);
    const first = (["message", "name", "mail"] as const).find((key) => problems[key]);
    if (first) event.currentTarget.querySelector<HTMLElement>(`#talk-${first}`)?.focus();
    else {
      setSentTo(fields.mail.trim());
      setFields(EMPTY);
    }
  };

  if (sentTo)
    return (
      <div className={s.sent} role="status">
        <h3>It is with us.</h3>
        <p>The answer goes to {sentTo} within one working day.</p>
        <button type="button" className={s.plainButton} onClick={() => setSentTo("")}>
          Write another message
        </button>
      </div>
    );

  const problem = (key: keyof Fields) =>
    wrong[key] && (
      <span className={s.error} id={`talk-${key}-error`}>
        {wrong[key]}
      </span>
    );
  const marks = (key: keyof Fields) => ({
    id: `talk-${key}`,
    value: fields[key],
    onChange: set(key),
    "aria-invalid": Boolean(wrong[key]),
    "aria-describedby": wrong[key] ? `talk-${key}-error` : undefined,
  });

  return (
    <form className={s.form} onSubmit={submit} noValidate>
      <div className={s.formField} data-wide="true">
        <label htmlFor="talk-message">What happened?</label>
        <textarea rows={4} {...marks("message")} />
        {problem("message")}
        <div aria-live="polite" className={s.suggest}>
          {found && (
            <p key={found.id}>
              This may answer it already: <a href={`#help/${found.id}`}>{found.title}</a>
            </p>
          )}
        </div>
      </div>
      <div className={s.formField}>
        <label htmlFor="talk-name">Your name</label>
        <input autoComplete="name" {...marks("name")} />
        {problem("name")}
      </div>
      <div className={s.formField}>
        <label htmlFor="talk-mail">Email</label>
        <input type="email" autoComplete="email" {...marks("mail")} />
        {problem("mail")}
      </div>
      <button type="submit" className={s.solid}>
        Send message
      </button>
    </form>
  );
}

function Chat() {
  const [waiting, setWaiting] = useState(false);
  return (
    <div className={s.panel}>
      <h3>{waiting ? "You are third in line" : "Chat with a person"}</h3>
      <p role="status">
        {waiting
          ? "It takes about four minutes. Keep this page open, you can read on while you wait."
          : "Have your parcel number ready. A person answers, not a machine."}
      </p>
      <button
        type="button"
        className={waiting ? s.plainButton : s.solid}
        onClick={() => setWaiting(!waiting)}
      >
        {waiting ? "Leave the line" : "Join the line"}
      </button>
    </div>
  );
}

/** Three ways to a person, each with its waiting time. */
export function Talk({ way, onWay }: { way: Way; onWay: (way: Way) => void }) {
  return (
    <section className={s.talk} id="talk" aria-labelledby="talk-title">
      <h2 id="talk-title">Talk to a person</h2>
      <fieldset className={s.ways}>
        <legend className={s.srOnly}>How do you want to reach us?</legend>
        {WAYS.map((item) => (
          <label key={item.id}>
            <input
              type="radio"
              name="way"
              checked={way === item.id}
              onChange={() => onWay(item.id)}
            />
            <b>{item.name}</b>
            <span className={s.wait}>{item.wait}</span>
            <small>{item.note}</small>
          </label>
        ))}
      </fieldset>
      <div className={s.talkPanel}>
        {way === "write" && <WriteForm />}
        {way === "chat" && <Chat />}
        {way === "call" && (
          <div className={s.panel}>
            <h3>
              <a href={`tel:${PHONE.replace(/ /g, "")}`}>{PHONE}</a>
            </h3>
            <p>The wait is about eleven minutes now. It is shortest before ten in the morning.</p>
          </div>
        )}
      </div>
    </section>
  );
}
