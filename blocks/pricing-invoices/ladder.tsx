"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { useMonth } from "./month";
import {
  along,
  fromPosition,
  type Key,
  keys,
  last,
  money,
  most,
  number,
  planFor,
  planOf,
  plans,
  pointAt,
  reason,
  start,
  toPosition,
  word,
  yearMonths,
} from "./plans";
import s from "./pricing-invoices.module.css";

const labels: Record<Key, string> = {
  invoices: "Invoices a month",
  people: "People",
  currencies: "Currencies",
};

const top = plans[last].price;
const count = plans.length;

/** The outline of the steps in a box of 100 by 100. */
const line = plans
  .map((p, i) => {
    const y = 100 - (100 * p.price) / top;
    return `${i ? "V" : "M0 "}${y}H${(100 * (i + 1)) / count}`;
  })
  .join("");

const pose = (distance: number) => {
  const { x, price } = pointAt(distance);
  return {
    move: `translate(${(100 * x) / count}%, ${(-100 * price) / top}%)`,
    clip: `inset(-1rem ${100 - (100 * x) / count}% -1rem 0)`,
    price: money(Math.round(price)),
    // The label leans back from the right edge on the last half step.
    lean: `translateX(${-50 - 100 * Math.max(0, x - last - 0.5)}%)`,
  };
};

const goal = (month: typeof start) =>
  along(Math.max(...keys.map((k) => toPosition(k, month[k]))), planOf(month));

const first = pose(goal(start));

/** A number you can type inside the sentence. */
function Field({ name }: { name: Key }) {
  const { month, set } = useMonth();
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? String(month[name]);

  const keyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") e.currentTarget.blur();
    const step = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
    if (!step) return;
    e.preventDefault();
    setDraft(null);
    set(name, month[name] + step);
  };

  return (
    <input
      className={s.field}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      role="spinbutton"
      aria-label={labels[name]}
      aria-valuemin={1}
      aria-valuemax={most(name)}
      aria-valuenow={month[name]}
      value={shown}
      style={{ width: `calc(${Math.max(1, shown.length)}ch + 0.36em)` }}
      onFocus={(e) => e.target.select()}
      onBlur={() => setDraft(null)}
      onKeyDown={keyDown}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
        const n = Number(digits);
        setDraft(n > most(name) ? String(most(name)) : digits);
        if (n) set(name, n);
      }}
    />
  );
}

/** The same number as a slider, on a ruler that shares its columns with the steps. */
function Ruler({ name, decides }: { name: Key; decides: boolean }) {
  const { month, set } = useMonth();
  const n = month[name];

  const keyDown = (e: KeyboardEvent) => {
    const to = {
      ArrowRight: n + 1,
      ArrowUp: n + 1,
      ArrowLeft: n - 1,
      ArrowDown: n - 1,
      PageUp: n + 10,
      PageDown: n - 10,
      Home: 1,
      End: most(name),
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    set(name, to);
  };

  return (
    <div className={s.ruler}>
      <span className={s.rulerName} aria-hidden="true">
        {labels[name]}
      </span>
      <div className={s.track}>
        <div className={s.limits} aria-hidden="true">
          {plans.map((p) => (
            <span key={p.name}>{number(p[name])}</span>
          ))}
        </div>
        <input
          type="range"
          min={0}
          max={count}
          step="any"
          value={toPosition(name, n)}
          data-decides={decides}
          aria-label={labels[name]}
          aria-valuetext={`${number(n)} ${word(name, n)}`}
          onKeyDown={keyDown}
          onChange={(e) => set(name, fromPosition(name, Number(e.target.value)))}
        />
      </div>
    </div>
  );
}

export function Ladder() {
  const { month, plan } = useMonth();
  const { name, price } = plans[plan];
  const dot = useRef<HTMLDivElement>(null);
  const passed = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLSpanElement>(null);
  const motion = useRef({ at: goal(start), speed: 0 });
  const target = goal(month);

  // The dot walks the outline on a critically damped spring, so a new number can turn it at any time.
  useEffect(() => {
    const m = motion.current;
    const draw = () => {
      const p = pose(m.at);
      if (dot.current) dot.current.style.transform = p.move;
      if (passed.current) passed.current.style.clipPath = p.clip;
      if (tag.current) {
        tag.current.textContent = p.price;
        tag.current.style.transform = p.lean;
      }
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      m.at = target;
      m.speed = 0;
      draw();
      return;
    }
    let before = 0;
    let frame = requestAnimationFrame(function tick(now) {
      let left = before ? Math.min(0.05, (now - before) / 1000) : 1 / 60;
      before = now;
      while (left > 0) {
        const dt = Math.min(left, 1 / 120);
        m.speed += (64 * (target - m.at) - 16 * m.speed) * dt;
        m.at += m.speed * dt;
        left -= dt;
      }
      const there = Math.abs(target - m.at) < 0.0005 && Math.abs(m.speed) < 0.005;
      if (there) {
        m.at = target;
        m.speed = 0;
      }
      draw();
      if (!there) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return (
    <section className={s.hero} aria-labelledby="pricing-title">
      <div className={s.say}>
        <h1 id="pricing-title">Free until you grow.</h1>
        <p className={s.sentence}>
          <span>
            I send <Field name="invoices" /> {word("invoices", month.invoices)} a month,
          </span>{" "}
          <span>
            with <Field name="people" /> {word("people", month.people)},
          </span>{" "}
          <span>
            in <Field name="currencies" /> {word("currencies", month.currencies)}.
          </span>
        </p>
        <div className={s.answer}>
          <div role="status">
            <p className={s.verdict}>
              {name}, {money(price)} a month
            </p>
            <p>{reason(month)}</p>
            {plan > 0 && (
              <p>
                Or {money(price * yearMonths)} for the year, which saves you{" "}
                {money(price * (12 - yearMonths))}.
              </p>
            )}
          </div>
          <a className={s.button} href="#start">
            Start free
          </a>
        </div>
      </div>

      <div className={s.stage} aria-hidden="true">
        <div className={s.steps}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path className={s.ahead} d={`${line}V100H0Z`} />
            <path className={s.aheadLine} d={line} />
          </svg>
          <div ref={passed} className={s.passed} style={{ clipPath: first.clip }}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path className={s.behind} d={`${line}V100H0Z`} />
              <path className={s.behindLine} d={line} />
            </svg>
          </div>
          <div ref={dot} className={s.dot} style={{ transform: first.move }}>
            <span ref={tag} style={{ transform: first.lean }}>
              {first.price}
            </span>
            <i />
          </div>
        </div>
      </div>

      <div className={s.rulers}>
        <div className={s.names} aria-hidden="true">
          {plans.map((p, i) => (
            <span key={p.name} data-yours={i === plan}>
              {p.name} <b>{money(p.price)}</b>
            </span>
          ))}
        </div>
        {keys.map((k) => (
          <Ruler key={k} name={k} decides={planFor(k, month[k]) === plan} />
        ))}
      </div>
    </section>
  );
}
