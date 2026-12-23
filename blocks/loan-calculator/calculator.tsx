"use client";

import { Check, Minus, Plus } from "lucide-react";
import { type CSSProperties, type FormEvent, useState } from "react";
import { Amortisation, payment } from "./amortisation";
import s from "./loan-calculator.module.css";
import { Odometer } from "./odometer";

const count = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const dollars = (n: number) => `$${count.format(n)}`;

const deposits = [5, 10, 15, 20, 25];
const term = { min: 10, max: 30 };
const price = { min: 50_000, max: 3_000_000, step: 10_000 };
const clamp = (n: number) => Math.min(price.max, Math.max(price.min, n));

export function Calculator({ rate }: { rate: number }) {
  const [value, setValue] = useState(640_000);
  const [draft, setDraft] = useState<string | null>(null);
  const [deposit, setDeposit] = useState(20);
  const [years, setYears] = useState(24);
  const [sent, setSent] = useState(false);

  const down = Math.round((value * deposit) / 100);
  const loan = value - down;
  const exact = payment(loan, rate, years);
  const monthly = Math.round(exact);
  const interest = Math.round(exact * years * 12 - loan);

  // Any change makes the earlier request out of date, so the button asks again.
  const change = (next: () => void) => {
    next();
    setSent(false);
  };
  const step = (by: number) =>
    change(() => {
      setDraft(null);
      setValue((v) => clamp(v + by));
    });
  const type = (text: string) =>
    change(() => {
      const n = Number(text.replace(/\D/g, "").slice(0, 7));
      setDraft(n ? dollars(n) : "");
      if (n >= price.min) setValue(clamp(n));
    });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setDraft(null);
    setSent(true);
  };

  return (
    <form className={s.card} onSubmit={submit}>
      <div className={s.result}>
        <div className={s.answer}>
          <p className={s.monthly}>
            <span className={s.srOnly} role="status">
              {dollars(monthly)} a month for {years} years. {dollars(interest)} of interest in
              total.
            </span>
            <span aria-hidden="true">$</span>
            <Odometer value={monthly} places={5} />
          </p>
          <p className={s.unit}>a month</p>
        </div>
        <dl className={s.key}>
          <div>
            <dt>Interest</dt>
            <dd>{dollars(interest)}</dd>
          </div>
          <div>
            <dt>Loan</dt>
            <dd>{dollars(loan)}</dd>
          </div>
        </dl>
        <Amortisation loan={loan} rate={rate} years={years} longest={term.max} />
      </div>

      <div className={s.field}>
        <label htmlFor="loan-value">Price of the house</label>
        <div className={s.value}>
          <input
            id="loan-value"
            inputMode="numeric"
            autoComplete="off"
            value={draft ?? dollars(value)}
            onChange={(e) => type(e.target.value)}
            onBlur={() => setDraft(null)}
            onKeyDown={(e) => {
              const by = { ArrowUp: price.step, ArrowDown: -price.step }[e.key];
              if (!by) return;
              e.preventDefault();
              step(by);
            }}
          />
          <button
            type="button"
            aria-label={`${dollars(price.step)} less`}
            onClick={() => step(-price.step)}
          >
            <Minus size={18} />
          </button>
          <button
            type="button"
            aria-label={`${dollars(price.step)} more`}
            onClick={() => step(price.step)}
          >
            <Plus size={18} />
          </button>
        </div>
      </div>

      <fieldset className={s.field}>
        <legend>
          Deposit <span className={s.aside}>{dollars(down)}</span>
        </legend>
        <div
          className={s.chips}
          style={
            { "--chip": deposits.indexOf(deposit), "--chips": deposits.length } as CSSProperties
          }
        >
          {deposits.map((d) => (
            <label key={d}>
              <input
                type="radio"
                name="loan-deposit"
                value={d}
                checked={deposit === d}
                onChange={() => change(() => setDeposit(d))}
              />
              {d}%
            </label>
          ))}
        </div>
      </fieldset>

      <div className={s.field}>
        <label htmlFor="loan-term">Years to pay it back</label>
        <div
          className={s.term}
          style={{ "--at": (years - term.min) / (term.max - term.min) } as CSSProperties}
        >
          <span className={s.track} aria-hidden="true">
            <span className={s.fill} />
          </span>
          <span className={s.rail} aria-hidden="true">
            <span className={s.thumb}>{years}</span>
          </span>
          <input
            id="loan-term"
            type="range"
            min={term.min}
            max={term.max}
            value={years}
            aria-valuetext={`${years} years`}
            onChange={(e) => change(() => setYears(Number(e.target.value)))}
          />
        </div>
      </div>

      <button type="submit" className={s.submit} data-sent={sent || undefined}>
        {sent ? (
          <>
            <Check size={20} strokeWidth={2.4} /> Held for you for 30 days
          </>
        ) : (
          "Hold this rate"
        )}
      </button>
    </form>
  );
}
