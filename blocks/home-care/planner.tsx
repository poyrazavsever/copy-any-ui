"use client";

import { Minus, Plus, Printer } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  clock,
  count,
  DAYS,
  hoursOf,
  NIGHT,
  type Plan,
  pounds,
  START,
  VISITS,
  type VisitId,
} from "./care";
import s from "./home-care.module.css";

const flip = (days: number[], d: number) =>
  days.includes(d) ? days.filter((v) => v !== d) : [...days, d].sort((a, b) => a - b);

function DayKeys({
  name,
  days,
  onFlip,
}: {
  name: string;
  days: number[];
  onFlip: (d: number) => void;
}) {
  return (
    <fieldset className={s.keys}>
      <legend className={s.hidden}>{name}, days</legend>
      {DAYS.map((d, i) => (
        <button
          key={d}
          type="button"
          aria-pressed={days.includes(i)}
          aria-label={`${name} on ${d}`}
          onClick={() => onFlip(i)}
        >
          {d.slice(0, 2)}
        </button>
      ))}
    </fieldset>
  );
}

export function Planner() {
  const [plan, setPlan] = useState<Plan>(START);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);
  const done = useRef<HTMLHeadingElement>(null);
  const sum = count(plan);

  useEffect(() => {
    if (sent) done.current?.focus({ preventScroll: true });
  }, [sent]);

  const change = (next: Plan) => {
    setSent(false);
    setPlan(next);
  };
  const flipDay = (id: VisitId, d: number) =>
    change({ ...plan, days: { ...plan.days, [id]: flip(plan.days[id], d) } });
  const longer = (id: VisitId, by: number) =>
    change({ ...plan, min: { ...plan.min, [id]: plan.min[id] + by } });
  const send = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  const week = DAYS.map((day, d) => ({
    day,
    visits: VISITS.filter((v) => plan.days[v.id].includes(d)),
    night: plan.nights.includes(d),
  })).filter((v) => v.visits.length || v.night);
  const empty = week.length === 0;

  return (
    <section className={s.planner} id="plan" aria-labelledby="plan-title">
      <div className={s.plannerHead}>
        <h2 id="plan-title">Plan a week before you ring</h2>
        <p>Choose the days. Change it as often as you like, nothing is sent until you say so.</p>
      </div>

      <div className={s.choices}>
        {VISITS.map((v) => (
          <div key={v.id} className={s.choice}>
            <h3>{v.name}</h3>
            <p>
              From {clock(v.at)}. {v.text}.
            </p>
            <DayKeys name={v.name} days={plan.days[v.id]} onFlip={(d) => flipDay(v.id, d)} />
            <div className={s.length}>
              <button
                type="button"
                aria-label={`${v.name}: 15 minutes shorter`}
                disabled={plan.min[v.id] <= 30}
                onClick={() => longer(v.id, -15)}
              >
                <Minus size={20} aria-hidden="true" />
              </button>
              <span aria-live="polite">{hoursOf(plan.min[v.id])}</span>
              <button
                type="button"
                aria-label={`${v.name}: 15 minutes longer`}
                disabled={plan.min[v.id] >= 120}
                onClick={() => longer(v.id, 15)}
              >
                <Plus size={20} aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
        <div className={s.choice}>
          <h3>Somebody there at night</h3>
          <p>From 22:00 to 7:00, asleep in the next room. £{NIGHT} a night.</p>
          <DayKeys
            name="Night"
            days={plan.nights}
            onFlip={(d) => change({ ...plan, nights: flip(plan.nights, d) })}
          />
        </div>
      </div>

      <div className={s.letter}>
        <div className={s.sum} aria-live="polite">
          <strong>{pounds(sum.pence)}</strong>
          <span>
            a week for {sum.visits} {sum.visits === 1 ? "visit" : "visits"}, {hoursOf(sum.min)}
            {plan.nights.length > 0 &&
              ` and ${plan.nights.length} ${plan.nights.length === 1 ? "night" : "nights"}`}
          </span>
        </div>
        {empty ? (
          <p className={s.nothing}>No visits yet. Choose a day on the left.</p>
        ) : (
          <dl className={s.weekList}>
            {week.map((w) => (
              <div key={w.day}>
                <dt>{w.day}</dt>
                <dd>
                  {w.visits.map((v) => (
                    <span key={v.id}>
                      <b>{clock(v.at)}</b> {v.name}
                    </span>
                  ))}
                  {w.night && (
                    <span>
                      <b>22:00</b> Night
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        )}
        {sent ? (
          <div className={s.sent}>
            <h3 ref={done} tabIndex={-1}>
              Thank you, {name.trim()}.
            </h3>
            <p>
              Odalys from the office has your week and rings you on {phone} tomorrow between 9 and
              11. Nothing is booked yet.
            </p>
          </div>
        ) : (
          <form onSubmit={send}>
            <label>
              Your name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
              />
            </label>
            <label>
              Your phone number
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                autoComplete="tel"
              />
            </label>
            <button type="submit" disabled={empty}>
              Send this week
            </button>
          </form>
        )}
        <button type="button" className={s.print} onClick={() => window.print()} disabled={empty}>
          <Printer size={20} aria-hidden="true" />
          Print it for the kitchen table
        </button>
      </div>
    </section>
  );
}
