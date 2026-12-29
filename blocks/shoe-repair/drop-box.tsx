"use client";

import { type FormEvent, useState } from "react";
import { DAYS, lines, ready, total } from "./jobs";
import s from "./shoe-repair.module.css";
import { useTicket } from "./ticket-context";

export function DropBoxForm() {
  const { picks, day } = useTicket();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [done, setDone] = useState(false);
  const list = lines(picks);
  const due = ready(picks, day);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setDone(true);
  };

  return (
    <div className={s.slip} id="ticket">
      <div className={s.slipHead}>
        <h3>{done ? "Ticket number" : "Your ticket"}</h3>
        <p className={s.number}>{done ? "4127" : `£${total(picks)}`}</p>
      </div>
      <ul className={s.slipLines}>
        {list.length === 0 && <li>No repair chosen. We look at them and ring you first.</li>}
        {list.map((line) => (
          <li key={line.part}>
            <span>
              {line.name}, {line.material.name.toLowerCase()}
            </span>
            <span>£{line.material.price}</span>
          </li>
        ))}
        {list.length > 0 && (
          <li>
            <span>
              In {DAYS[day]}
              {due.sameDay ? " by 10:00" : ""}
            </span>
            <span>
              Out {due.day} {due.time}
            </span>
          </li>
        )}
      </ul>
      {done ? (
        <div className={s.done}>
          <p role="status">
            <b>Thank you, {name}.</b> Write 4127 on a paper tag from the box and tie it to the pair.
            We text {phone} when they are ready. You pay when you collect.
          </p>
          <button type="button" onClick={() => setDone(false)}>
            Change something
          </button>
        </div>
      ) : (
        <form onSubmit={submit}>
          <label>
            <span>Name</span>
            <input
              required
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label>
            <span>Mobile, for one text</span>
            <input
              required
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
          </label>
          <button type="submit">Give me a number</button>
        </form>
      )}
    </div>
  );
}
