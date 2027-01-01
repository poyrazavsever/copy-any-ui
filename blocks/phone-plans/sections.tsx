"use client";

import { Minus, Plus } from "lucide-react";
import { type FormEvent, useState } from "react";
import { COUNTRY, RAILWAY, SIZE, TOWNS } from "./country";
import s from "./phone-plans.module.css";
import {
  abroadWords,
  COUNT,
  checkNumber,
  cost,
  DATA,
  fitting,
  money,
  monthOf,
  NUMBERS,
  type NumberAnswer,
  type Plan,
  SMALL_THINGS,
  SWITCH_DAYS,
  USES,
  type Week,
} from "./plan";

type PlanProps = { plan: Plan; onPlan: (part: Partial<Plan>) => void };

/** Turns a normal week into gigabytes, and gigabytes into the right step of the plan. */
export function YourWeek({ plan, onPlan }: PlanProps) {
  const [week, setWeek] = useState<Week>({ films: 2, calls: 1, music: 10, maps: 3 });
  const month = monthOf(week);
  const fit = fitting(month);
  const { gb } = DATA[fit];
  const tooMuch = month > gb;
  return (
    <section className={s.week} id="amount" aria-labelledby="week-title">
      <div className={s.weekSum}>
        <h2 id="week-title">
          Your week is about <b>{month} GB</b> a month
        </h2>
        <p aria-live="polite">
          {plan.data === fit
            ? `Your plan has ${gb} GB. That fits.`
            : tooMuch
              ? `More than our largest plan, ${gb} GB. The rest runs slower.`
              : `${gb} GB would be enough. You have ${DATA[plan.data].gb} GB now.`}
        </p>
        <button
          type="button"
          className={s.dark}
          disabled={plan.data === fit}
          onClick={() => onPlan({ data: fit })}
        >
          {plan.data === fit ? "In your plan" : `Set my plan to ${gb} GB`}
        </button>
      </div>
      <div className={s.uses}>
        {USES.map((use) => (
          <div key={use.id} className={s.use}>
            <span>
              {use.name}
              <small>{use.gb >= 1 ? `${use.gb} GB` : `${use.gb * 1000} MB`} an hour</small>
            </span>
            <span className={s.stepper}>
              <button
                type="button"
                aria-label={`Less: ${use.name}`}
                disabled={week[use.id] === 0}
                onClick={() => setWeek({ ...week, [use.id]: week[use.id] - 1 })}
              >
                <Minus size={22} strokeWidth={3} />
              </button>
              <output aria-label={`${use.name}, hours a week`}>{week[use.id]} h</output>
              <button
                type="button"
                aria-label={`More: ${use.name}`}
                disabled={week[use.id] === use.most}
                onClick={() => setWeek({ ...week, [use.id]: week[use.id] + 1 })}
              >
                <Plus size={22} strokeWidth={3} />
              </button>
            </span>
          </div>
        ))}
        <p>
          Hours a week, away from wifi. We add {SMALL_THINGS} GB for messages, mail and reading. An
          estimate: films in high definition take about three times as much.
        </p>
      </div>
    </section>
  );
}

export function Coverage() {
  const [id, setId] = useState("osk");
  const town = TOWNS.find((one) => one.id === id) ?? TOWNS[0];
  return (
    <section className={s.coverage} id="coverage" aria-labelledby="coverage-title">
      <div className={s.coverText}>
        <h2 id="coverage-title">Data that never runs out on the train</h2>
        <p>
          We built our masts along the railway first. Between all six towns of Fenwold the line has
          fast signal, tunnels included.
        </p>
        <ul className={s.towns}>
          {TOWNS.map((one) => (
            <li key={one.id}>
              <button type="button" aria-pressed={one.id === id} onClick={() => setId(one.id)}>
                {one.name}
              </button>
            </li>
          ))}
        </ul>
        <p className={s.townSays} aria-live="polite">
          <b>{town.name}.</b> {town.says}
        </p>
      </div>
      <figure className={s.map}>
        <svg
          viewBox={`0 0 ${SIZE.w} ${SIZE.h}`}
          role="img"
          aria-label="Fenwold in dots. Large dots, fast signal: around the towns and along the railway. Two small areas are weak."
        >
          <path d={COUNTRY.paths.fast} className={s.fast} />
          <path d={COUNTRY.paths.good} className={s.good} />
          <path d={COUNTRY.paths.weak} className={s.weak} />
          <path d={RAILWAY} className={s.rail} />
          {TOWNS.map((one) => (
            <circle key={one.id} cx={one.x} cy={one.y} r="8" className={s.station} />
          ))}
          <g className={s.pin} style={{ transform: `translate(${town.x}px, ${town.y}px)` }}>
            <circle r="23" />
            <circle r="9" />
          </g>
        </svg>
        <figcaption>
          <span data-level="fast">Fast</span>
          <span data-level="good">Good</span>
          <span data-level="weak">Weak</span>
          <span data-level="rail">Railway</span>
        </figcaption>
      </figure>
    </section>
  );
}

export function Family({ plan, onPlan }: PlanProps) {
  return (
    <section className={s.family} id="family" aria-labelledby="family-title">
      <h2 id="family-title">The more of you, the less each pays</h2>
      <p>
        Everybody shares the {DATA[plan.data].gb} GB. The first number is {money(NUMBERS[0])}, the
        second {money(NUMBERS[1])}, the third {money(NUMBERS[2])}, every one after that{" "}
        {money(NUMBERS[3])}.
      </p>
      <fieldset className={s.people}>
        <legend className={s.srOnly}>How many numbers</legend>
        {NUMBERS.map((_, index) => {
          const numbers = index + 1;
          const each = cost({ ...plan, numbers }).total / numbers;
          return (
            <label key={COUNT[index]}>
              <input
                type="radio"
                name="people"
                checked={plan.numbers === numbers}
                onChange={() => onPlan({ numbers })}
              />
              <span>
                <b>{numbers}</b>
                <span>{money(Math.round(each * 100) / 100)}</span>
                <small>{numbers === 1 ? "alone" : "each"}</small>
              </span>
            </label>
          );
        })}
      </fieldset>
    </section>
  );
}

export function Switching() {
  const [dayId, setDayId] = useState("wed");
  const [typed, setTyped] = useState("");
  const [answer, setAnswer] = useState<NumberAnswer | null>(null);
  const day = SWITCH_DAYS.find((one) => one.id === dayId) ?? SWITCH_DAYS[0];
  const check = (event: FormEvent) => {
    event.preventDefault();
    setAnswer(checkNumber(typed));
  };
  return (
    <section className={s.switching} id="switch" aria-labelledby="switch-title">
      <div className={s.switchHead}>
        <h2 id="switch-title">Switch on a {day.day.split(" ")[0]}, keep your number</h2>
        <fieldset className={s.daysRow}>
          <legend>Move my number on</legend>
          {SWITCH_DAYS.map((one) => (
            <label key={one.id}>
              <input
                type="radio"
                name="switch-day"
                checked={one.id === dayId}
                onChange={() => setDayId(one.id)}
              />
              <span>{one.day}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <ol className={s.dates}>
        <li>
          <b>{day.order}</b>
          <p>Order by 18:00. Have the transfer code from your old network ready.</p>
        </li>
        <li>
          <b>{day.card}</b>
          <p>The SIM card is in your letterbox. With an eSIM you skip this step.</p>
        </li>
        <li>
          <b>{day.day}</b>
          <p>Your number moves before breakfast. Your old contract for it ends the same day.</p>
        </li>
      </ol>
      <form className={s.keep} onSubmit={check} noValidate>
        <label htmlFor="old-number">Can my number come along?</label>
        <div>
          <input
            id="old-number"
            type="tel"
            autoComplete="off"
            placeholder="07700 900214"
            value={typed}
            aria-invalid={answer?.kind === "wrong"}
            aria-describedby="old-number-answer"
            onChange={(event) => {
              setTyped(event.target.value);
              setAnswer(null);
            }}
          />
          <button type="submit" className={s.dark}>
            Check
          </button>
        </div>
        <p id="old-number-answer" role="status" data-kind={answer?.kind}>
          {answer?.text ?? "We only look at the kind of number. Nothing is stored."}
        </p>
      </form>
    </section>
  );
}

const QUESTIONS = [
  {
    ask: "What happens when the data is used up?",
    say: "You stay online at 1 Mbit per second until the month ends. Messages, music and maps still work, films will stutter. There is no extra charge, ever.",
  },
  {
    ask: "How long am I tied to it?",
    say: "One month at a time. Change the plan or leave it in your account, up to the last day of the month.",
  },
  {
    ask: "What does abroad mean here?",
    say: "In the countries you add, you use the same data as at home. Calls back home are included. Anywhere else, data is off until you add the country.",
  },
  {
    ask: "Can I give a child less data?",
    say: "Yes. Every number can have its own limit inside the shared amount. You set it in the account of the first number.",
  },
  {
    ask: "Will my phone work?",
    say: "Any unlocked phone that knows 4G does. If yours is locked, your old network can tell you how to unlock it.",
  },
];

export function Questions() {
  return (
    <section className={s.questions} id="questions" aria-labelledby="questions-title">
      <h2 id="questions-title">Good questions</h2>
      <div>
        {QUESTIONS.map((one, index) => (
          <details key={one.ask} open={index === 0}>
            <summary>
              {one.ask}
              <Plus size={28} strokeWidth={2.5} aria-hidden="true" />
            </summary>
            <p>{one.say}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Order({ plan }: { plan: Plan }) {
  const [mail, setMail] = useState("");
  const [wrong, setWrong] = useState(false);
  const [sent, setSent] = useState("");
  const sum = cost(plan);
  const send = (event: FormEvent) => {
    event.preventDefault();
    const good = /^\S+@\S+\.\S{2,}$/.test(mail.trim());
    setWrong(!good);
    if (good) setSent(mail.trim());
  };
  return (
    <section className={s.order} id="order" aria-labelledby="order-title">
      <h2 id="order-title">
        {DATA[plan.data].gb} GB, {COUNT[plan.numbers - 1]}, at home and in{" "}
        {abroadWords(plan.countries)}
      </h2>
      <p className={s.orderPrice}>
        {money(sum.total)} <span>a month, tax included</span>
      </p>
      {sent ? (
        <p role="status" className={s.sent}>
          Your plan is saved. The link to finish the order is on its way to {sent}.
        </p>
      ) : (
        <form onSubmit={send} noValidate>
          <label htmlFor="mail">Email</label>
          <div>
            <input
              id="mail"
              type="email"
              autoComplete="email"
              value={mail}
              aria-invalid={wrong}
              aria-describedby="mail-note"
              onChange={(event) => {
                setMail(event.target.value);
                setWrong(false);
              }}
            />
            <button type="submit" className={s.dark}>
              Send me this plan
            </button>
          </div>
          <p id="mail-note" role={wrong ? "alert" : undefined}>
            {wrong
              ? "We need a full address, like name@post.example."
              : "You pay nothing before you have seen and confirmed the order."}
          </p>
        </form>
      )}
    </section>
  );
}
