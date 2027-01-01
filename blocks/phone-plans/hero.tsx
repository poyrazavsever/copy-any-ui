"use client";

import { Check } from "lucide-react";
import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { Bars } from "./bars";
import s from "./phone-plans.module.css";
import { abroadWords, COUNT, COUNTRIES, cost, DATA, money, type Plan } from "./plan";

type PlanProps = { plan: Plan; onPlan: (part: Partial<Plan>) => void };

/** A word of the sentence with a real select lying over it. */
function Word({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: number;
  options: string[];
  onChange: (next: number) => void;
}) {
  return (
    <span className={s.word}>
      <span aria-hidden="true">{options[value]}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      >
        {options.map((option, index) => (
          <option key={option} value={index}>
            {option}
          </option>
        ))}
      </select>
    </span>
  );
}

function Abroad({ plan, onPlan }: PlanProps) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const keys = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !open) return;
    setOpen(false);
    button.current?.focus();
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: only listens for Escape from the list inside
    <span className={s.abroad} ref={box} onKeyDown={keys}>
      <button
        ref={button}
        type="button"
        className={s.word}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        {abroadWords(plan.countries)}
      </button>
      {open && (
        <span className={s.countries} id={id}>
          <span className={s.countryList}>
            {COUNTRIES.map((country) => (
              <label key={country.id}>
                <input
                  type="checkbox"
                  checked={plan.countries.includes(country.id)}
                  onChange={() =>
                    onPlan({
                      countries: plan.countries.includes(country.id)
                        ? plan.countries.filter((one) => one !== country.id)
                        : [...plan.countries, country.id],
                    })
                  }
                />
                <span className={s.tick} aria-hidden="true">
                  <Check size={16} strokeWidth={3.5} />
                </span>
                {country.name}
                <b>{money(country.pounds)}</b>
              </label>
            ))}
          </span>
          <button type="button" className={s.closeList} onClick={() => setOpen(false)}>
            Done
          </button>
        </span>
      )}
    </span>
  );
}

export function Hero({ plan, onPlan }: PlanProps) {
  const sum = cost(plan);
  const { gb } = DATA[plan.data];
  return (
    <section className={s.hero} id="plan">
      <h1 className={s.sentence}>
        I need{" "}
        <Word
          label="Data a month"
          value={plan.data}
          options={DATA.map((step) => `${step.gb} GB`)}
          onChange={(data) => onPlan({ data })}
        />{" "}
        a month for{" "}
        <Word
          label="How many numbers"
          value={plan.numbers - 1}
          options={COUNT}
          onChange={(index) => onPlan({ numbers: index + 1 })}
        />
        , at home and in <Abroad plan={plan} onPlan={onPlan} />
      </h1>

      <div className={s.signal}>
        <Bars data={plan.data} />
        <p className={s.price} aria-live="polite">
          <b>{money(sum.total)}</b>
          <span>a month</span>
        </p>
      </div>

      <div className={s.slider}>
        <label htmlFor="data">
          Slide your data <b>{gb} GB</b>
        </label>
        <input
          id="data"
          type="range"
          min={0}
          max={DATA.length - 1}
          value={plan.data}
          aria-valuetext={`${gb} gigabytes`}
          style={{ "--at": plan.data / (DATA.length - 1) } as React.CSSProperties}
          onChange={(event) => onPlan({ data: Number(event.target.value) })}
        />
        <p>
          Full speed up to {gb} GB. After that it gets slower, but it never stops or costs more.
        </p>
      </div>

      <div className={s.take}>
        <a href="#order" className={s.main}>
          Take this plan
        </a>
        <dl>
          <div>
            <dt>{gb} GB</dt>
            <dd>{money(sum.data)}</dd>
          </div>
          <div>
            <dt>{COUNT[plan.numbers - 1]}</dt>
            <dd>{money(sum.numbers)}</dd>
          </div>
          <div>
            <dt>abroad</dt>
            <dd>{money(sum.abroad)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
