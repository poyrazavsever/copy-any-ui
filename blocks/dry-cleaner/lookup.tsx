"use client";

import { type FormEvent, useState } from "react";
import s from "./dry-cleaner.module.css";
import { DAYS, HELD_NUMBER, pounds, SAMPLE_NUMBER, sum } from "./goods";
import { useTicket } from "./ticket-context";

/** The sample: a coat, a jumper and two pairs of trousers, brought in on a Monday. */
const SAMPLE = sum({ coat: 1, jumper: 1, trousers: 2 }, 0, false);
const STEPS = ["Tagged", "Cleaned", "Pressed", "On the rail"];

const listed = (ticket: typeof SAMPLE) =>
  ticket.lines
    .map(({ piece, count }) => `${count} ${(count > 1 ? piece.many : piece.name).toLowerCase()}`)
    .join(", ");

export function Lookup() {
  const { held } = useTicket();
  const [number, setNumber] = useState("");
  const [asked, setAsked] = useState<string | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (number) setAsked(number);
  };
  const mine = asked === HELD_NUMBER && held;

  return (
    <section className={s.lookup} id="lookup" aria-labelledby="lookup-title">
      <h2 id="lookup-title">Is it ready?</h2>
      <form onSubmit={submit}>
        <label htmlFor="dc-number">The four figures on your pink ticket</label>
        <div>
          <input
            id="dc-number"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            placeholder="0000"
            value={number}
            onChange={(event) => {
              setNumber(event.target.value.replace(/\D/g, ""));
              setAsked(null);
            }}
          />
          <button type="submit" className={s.solid}>
            Look it up
          </button>
        </div>
        <p>
          No ticket at hand?{" "}
          <button
            type="button"
            onClick={() => {
              setNumber(SAMPLE_NUMBER);
              setAsked(SAMPLE_NUMBER);
            }}
          >
            Try {SAMPLE_NUMBER}
          </button>
        </p>
      </form>
      <div className={s.answer} aria-live="polite">
        {asked === SAMPLE_NUMBER ? (
          <>
            <p className={s.verdict}>Pressed. On the rail on {DAYS[SAMPLE.ready]} from noon.</p>
            <ol>
              {STEPS.map((step, index) => (
                <li
                  key={step}
                  data-state={index < 2 ? "done" : index === 2 ? "now" : "next"}
                  aria-current={index === 2 ? "step" : undefined}
                >
                  <b>{step}</b>
                  {DAYS[SAMPLE.days[index]]}
                </li>
              ))}
            </ol>
            <p>
              {listed(SAMPLE)}. {pounds(SAMPLE.total)} to pay.
            </p>
          </>
        ) : mine ? (
          <>
            <p className={s.verdict}>
              Waiting for you. Ready on {DAYS[held.ready]} if you come in on {DAYS[held.days[0]]}.
            </p>
            <p>
              {listed(held)}. {pounds(held.total)} to pay.
            </p>
          </>
        ) : asked ? (
          <>
            <p className={s.verdict}>We have no ticket {asked}.</p>
            <p>
              Check the figures, or ring us on <a href="tel:01632960418">01632 960418</a>.
            </p>
          </>
        ) : (
          <p className={s.verdict}>Type the number and see which day to come.</p>
        )}
      </div>
    </section>
  );
}
