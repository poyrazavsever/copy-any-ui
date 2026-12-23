"use client";

import { Check } from "lucide-react";
import { type FormEvent, useState } from "react";
import { type DayId, days, pitch, prices, type Time } from "./data";
import s from "./festival.module.css";

export function Tickets({ time }: { time: Time }) {
  const [picked, setPicked] = useState<DayId[]>(["sat"]);
  const [people, setPeople] = useState(2);
  const [tent, setTent] = useState(true);
  const [mail, setMail] = useState("");
  const [sent, setSent] = useState(false);

  const toggle = (id: DayId) => {
    setSent(false);
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };
  const each = prices[picked.length];
  const total = each * people + (tent && picked.length ? pitch : 0);
  const names = days.filter((d) => picked.includes(d.id)).map((d) => d.name);

  const book = (e: FormEvent) => {
    e.preventDefault();
    if (picked.length) setSent(true);
  };

  return (
    <section id="tickets" className={s.tickets} aria-labelledby="tickets-title">
      <div className={s.ticketTop}>
        <h2 id="tickets-title">Pick your days</h2>
        <p>One day is €79, two are €139, all three are €179. Night stages are included.</p>
      </div>
      <fieldset className={s.stubs}>
        <legend className={s.sr}>Days</legend>
        {days.map((d) => (
          <label key={d.id} className={s.stub}>
            <input type="checkbox" checked={picked.includes(d.id)} onChange={() => toggle(d.id)} />
            <span className={s.paper}>
              <span className={s.stubDay}>
                {d.name}
                <i aria-hidden>
                  <Check />
                </i>
              </span>
              <strong>{d.date}</strong>
              <span className={s.tear}>{time === "day" ? d.head : d.late}</span>
            </span>
          </label>
        ))}
      </fieldset>
      {sent ? (
        <div className={s.done} role="status">
          <p>
            Done. {names.join(" and ")} for {people}, €{total}. The tickets are on their way to{" "}
            {mail}.
          </p>
          <button type="button" className={`${s.pill} ${s.solid}`} onClick={() => setSent(false)}>
            Change it
          </button>
        </div>
      ) : (
        <form className={s.order} onSubmit={book}>
          <div className={s.people}>
            <span id="people-label">People</span>
            <fieldset aria-labelledby="people-label">
              <button
                type="button"
                aria-label="One less"
                disabled={people === 1}
                onClick={() => setPeople((n) => n - 1)}
              >
                −
              </button>
              <output>{people}</output>
              <button
                type="button"
                aria-label="One more"
                disabled={people === 8}
                onClick={() => setPeople((n) => n + 1)}
              >
                +
              </button>
            </fieldset>
          </div>
          <label className={s.tentRow}>
            <input type="checkbox" checked={tent} onChange={(e) => setTent(e.target.checked)} />
            <i aria-hidden>
              <Check />
            </i>
            Tent pitch, €{pitch}
          </label>
          <label className={s.mail}>
            <span className={s.sr}>Email</span>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="Your email"
              value={mail}
              onChange={(e) => setMail(e.target.value)}
            />
          </label>
          <button type="submit" className={`${s.pill} ${s.solid}`} disabled={!picked.length}>
            {picked.length ? `Reserve for €${total}` : "Pick a day first"}
          </button>
        </form>
      )}
    </section>
  );
}
