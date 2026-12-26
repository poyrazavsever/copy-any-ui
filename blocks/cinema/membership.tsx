"use client";

import { type FormEvent, useState } from "react";
import { useBooth } from "./booth";
import s from "./cinema.module.css";
import { fareOf, films, MEMBERSHIP } from "./data";
import { Round } from "./round";

const MANY = [1, 2, 3, 4, 5, 6, 7, 8];

export function Membership() {
  const { film } = useBooth();
  const [n, setN] = useState(3);
  const [sent, setSent] = useState(false);
  const without = n * 12 * fareOf("full").price;
  const within = MEMBERSHIP + n * 12 * fareOf("member").price;
  const kept = without - within;

  const join = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <section className={s.member} id="membership" tabIndex={-1} aria-labelledby="member-title">
      <div className={s.memberAsk}>
        <h2 id="member-title">How many films a month, honestly?</h2>
        <fieldset className={s.discs}>
          <legend className={s.hidden}>Films a month</legend>
          {MANY.map((k) => (
            <label key={k} data-lit={k <= n || undefined}>
              <input
                type="radio"
                name="cinema-films"
                value={k}
                checked={k === n}
                onChange={() => setN(k)}
              />
              <Round film={films[(film + k - 1) % films.length].id} />
              <span>{k}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <div className={s.memberAnswer} aria-live="polite">
        <p className={s.kept}>£{kept}</p>
        <p>
          {kept === 0
            ? `is what you would save. At one film a month a membership costs exactly what it gives back, £${within} either way. Come twice.`
            : `stays in your pocket each year. ${n * 12} films cost £${without} at the door, or £${within} with a £${MEMBERSHIP} membership and £${fareOf("member").price} tickets.`}
        </p>
        {sent ? (
          <p className={s.joined} role="status">
            Thank you. Your card will be at the door from tomorrow, bring £{MEMBERSHIP} and a name.
          </p>
        ) : (
          <form onSubmit={join}>
            <label>
              <span className={s.hidden}>Email address</span>
              <input type="email" required placeholder="you@example.com" autoComplete="email" />
            </label>
            <button type="submit" className={s.primary}>
              Join for a year
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
