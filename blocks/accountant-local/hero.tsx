"use client";

import { Minus, Plus } from "lucide-react";
import type { CSSProperties } from "react";
import s from "./accountant-local.module.css";
import { useAnswers } from "./answers";
import { fee, MAX_STAFF, people, TRADES } from "./books";
import { Shoebox } from "./shoebox";

/** Paper behind the fee slip. Each piece comes up once the month has that many receipts. */
const LOOSE = [
  { from: 10, x: 4, up: 5.2, turn: -13 },
  { from: 40, x: 78, up: 6.4, turn: 9 },
  { from: 60, x: 12, up: 8.6, turn: -6 },
  { from: 100, x: 74, up: 10.4, turn: 15 },
  { from: 150, x: 1, up: 11.6, turn: -17 },
  { from: 200, x: 70, up: 14.2, turn: 7 },
  { from: 260, x: 11, up: 15, turn: -9 },
];

export function Hero() {
  const { answers, answer } = useAnswers();
  const { lines, payslips, total } = fee(answers);
  const { trade, receipts, staff } = answers;

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <h1 id="hero-title">Bring the shoebox.</h1>

      <div className={s.ask}>
        <p>
          We are accountants for shops, trades and freelancers in Osmerley. Answer three questions
          and see what a month costs.
        </p>

        <fieldset className={s.question}>
          <legend>What are you?</legend>
          <div className={s.words}>
            {TRADES.map((t) => (
              <label key={t.id}>
                <input
                  type="radio"
                  name="trade"
                  checked={trade === t.id}
                  onChange={() => answer({ trade: t.id })}
                />
                <span>{t.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className={s.question}>
          <label htmlFor="receipts">Receipts in a month?</label>
          <div className={s.slide}>
            <input
              id="receipts"
              type="range"
              min={10}
              max={300}
              step={10}
              value={receipts}
              aria-valuetext={`About ${receipts}`}
              style={{ "--at": `${((receipts - 10) / 290) * 100}%` } as CSSProperties}
              onChange={(e) => answer({ receipts: Number(e.target.value) })}
            />
            <output htmlFor="receipts">{receipts}</output>
          </div>
        </div>

        <fieldset className={s.question}>
          <legend>Staff to pay?</legend>
          <div className={s.stepper}>
            <button
              type="button"
              aria-label="One person fewer"
              disabled={staff === 0}
              onClick={() => answer({ staff: staff - 1 })}
            >
              <Minus aria-hidden="true" />
            </button>
            <output aria-live="polite">{staff ? people(staff) : "Just me"}</output>
            <button
              type="button"
              aria-label="One person more"
              disabled={staff === MAX_STAFF}
              onClick={() => answer({ staff: staff + 1 })}
            >
              <Plus aria-hidden="true" />
            </button>
          </div>
        </fieldset>

        <div className={s.next}>
          <a className={s.button} href="#talk">
            Book a first talk
          </a>
          <p>30 minutes, free. We put the fee in writing after it.</p>
        </div>
      </div>

      <Shoebox className={s.heroBox}>
        <div className={s.loose} aria-hidden="true">
          {LOOSE.map((l) => (
            <span
              key={l.from}
              data-up={receipts >= l.from}
              style={
                {
                  "--x": `${l.x}%`,
                  "--up": `${l.up}rem`,
                  "--turn": `${l.turn}deg`,
                } as CSSProperties
              }
            />
          ))}
        </div>
        <div className={s.slip} data-staff={staff > 0}>
          <p className={s.total}>
            <b>£{total}</b> a month
          </p>
          <dl>
            {lines.map((l) => (
              <div key={l.id}>
                <dt>{l.label}</dt>
                <dd>£{l.price}</dd>
              </div>
            ))}
            <div className={s.payslips} aria-hidden={staff === 0}>
              <dt>Payslips, {people(Math.max(staff, 1))}</dt>
              <dd>£{staff ? payslips : 9}</dd>
            </div>
          </dl>
        </div>
      </Shoebox>
    </section>
  );
}
