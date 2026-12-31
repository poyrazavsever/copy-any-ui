"use client";

import { Minus, Plus } from "lucide-react";
import { type FormEvent, useState } from "react";
import { DINNER, type TicketId, tickets } from "./programme";
import s from "./two-day-conference.module.css";

export function Tickets() {
  const [kind, setKind] = useState<TicketId>("both");
  const [n, setN] = useState(1);
  const [dinner, setDinner] = useState(false);
  const [sent, setSent] = useState("");
  const t = tickets[kind];
  const most = Math.min(6, t.left);
  const sum = n * (t.price + (dinner && kind !== "fri" ? DINNER : 0));
  const change = (f: () => void) => {
    setSent("");
    f();
  };
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(String(new FormData(e.currentTarget).get("email")));
  };
  return (
    <form className={s.tickets} onSubmit={send}>
      <fieldset className={s.kinds}>
        <legend>Which days?</legend>
        {(Object.keys(tickets) as TicketId[]).map((id) => (
          <label key={id}>
            <input
              type="radio"
              name="ticket"
              checked={id === kind}
              onChange={() =>
                change(() => {
                  setKind(id);
                  setN(Math.min(n, tickets[id].left));
                })
              }
            />
            <span>
              <strong>{tickets[id].name}</strong>
              <em>{tickets[id].left} seats left</em>
              <b>£{tickets[id].price}</b>
            </span>
          </label>
        ))}
      </fieldset>
      <div className={s.pay}>
        <p className={s.count}>
          <button
            type="button"
            aria-label="One ticket less"
            disabled={n === 1}
            onClick={() => change(() => setN(n - 1))}
          >
            <Minus aria-hidden="true" />
          </button>
          <strong>{n}</strong>
          <button
            type="button"
            aria-label="One ticket more"
            disabled={n >= most}
            onClick={() => change(() => setN(n + 1))}
          >
            <Plus aria-hidden="true" />
          </button>
          <span>{n === 1 ? "ticket" : "tickets"}</span>
        </p>
        <label className={s.dinner}>
          <input
            type="checkbox"
            checked={dinner && kind !== "fri"}
            disabled={kind === "fri"}
            onChange={(e) => change(() => setDinner(e.target.checked))}
          />
          <span>Thursday dinner, one long table, £{DINNER} each</span>
        </label>
        <p className={s.sum}>£{sum}</p>
        <label className={s.mail}>
          Where do we send {n === 1 ? "it" : "them"}?
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@work.example"
          />
        </label>
        <button type="submit" className={s.solid}>
          Hold {n === 1 ? "this seat" : `these ${n} seats`}
        </button>
        <p role="status">
          {sent
            ? `Held for 24 hours. The invoice for £${sum} goes to ${sent}.`
            : "VAT is included. Give a ticket back until 12 June and you get all of it."}
        </p>
      </div>
    </form>
  );
}
