"use client";

import { Minus, Plus } from "lucide-react";
import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";
import {
  dayName,
  HIRE,
  isTaken,
  isWeekend,
  MAX_NIGHTS,
  MONTH_STARTS_ON,
  moonOn,
  NIGHTS,
  nightsOf,
  price,
  problem,
  WEEKEND_EXTRA,
} from "./booking";
import s from "./campsite.module.css";
import { TentIcon } from "./hero";
import { sleeps } from "./meadow";
import { useStay } from "./stay";
import type { TentKind } from "./tent";
import { smallTent, TentShapes } from "./tent-art";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const ALL = nightsOf(1, NIGHTS);

/** The lit part of the moon, as you see it from the north half of the world. */
function Moon({ age }: { age: number }) {
  const waxing = age < 0.5;
  const c = Math.cos(2 * Math.PI * age);
  const d = `M0-10A10 10 0 0 1 0 10A${Math.abs(c * 10).toFixed(2)} 10 0 0 ${c > 0 ? 0 : 1} 0-10Z`;
  return (
    <svg viewBox="-11 -11 22 22" aria-hidden="true">
      <circle r="10" className={s.moonDark} />
      <path d={d} transform={waxing ? undefined : "scale(-1 1)"} className={s.moonLit} />
    </svg>
  );
}

function moonName(age: number) {
  if (age < 0.02 || age > 0.98) return "new moon";
  if (Math.abs(age - 0.5) < 0.02) return "full moon";
  return "";
}

function Stepper({
  label,
  note,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  note: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className={s.stepper}>
      <p>
        {label} <small>{note}</small>
      </p>
      <button
        type="button"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        aria-label={`Fewer: ${label}`}
      >
        <Minus aria-hidden="true" />
      </button>
      <output aria-label={label}>{value}</output>
      <button
        type="button"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        aria-label={`More: ${label}`}
      >
        <Plus aria-hidden="true" />
      </button>
    </div>
  );
}

export function Nights() {
  const { pitch, from, nights, chooseNights, tent, chooseTent, party, setParty, shownTent } =
    useStay();
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState(from);
  const [done, setDone] = useState<{ title: string; text: string } | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const stay = { pitch, from, nights, party, tent };
  const { lines, total } = price(stay);
  const hurdle = problem(stay);
  const last = from + nights - 1;

  useEffect(() => {
    if (done) result.current?.focus();
  }, [done]);

  /** The first tap sets the first night, the second one the last night. */
  const tap = (night: number) => {
    const count = night - from + 1;
    const clear = !nightsOf(from, Math.max(1, count)).some((n) => isTaken(pitch.id, n));
    if (open && count > 1 && count <= MAX_NIGHTS && clear) {
      chooseNights(from, count);
      setOpen(false);
    } else {
      chooseNights(night, 1);
      setOpen(true);
    }
    setFocus(night);
  };

  const walk = (event: KeyboardEvent) => {
    const steps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    const by = steps[event.key];
    if (!by) return;
    event.preventDefault();
    const next = Math.max(1, Math.min(NIGHTS, focus + by));
    setFocus(next);
    grid.current?.querySelector<HTMLButtonElement>(`[data-night="${next}"]`)?.focus();
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (hurdle) return;
    const data = new FormData(event.currentTarget);
    setDone({
      title: `Pitch ${pitch.id} is yours, ${data.get("name")}`,
      text: `${dayName(from)} to ${dayName(from + nights)}. £${total}, to pay at the gate. The code for the gate goes to ${data.get("email")}.`,
    });
  };

  return (
    <section className={s.nights} id="nights" aria-labelledby="nights-title">
      <div className={s.calendar}>
        <h2 id="nights-title">We count in nights</h2>
        <p>
          Tap your first night, then your last. The darkest skies are around the new moon on 4 June.
        </p>
        <div className={s.month}>
          <h3>June 2027</h3>
          <p aria-live="polite">{open ? "Now tap your last night" : `Pitch ${pitch.id}`}</p>
        </div>
        <div className={s.weekdays} aria-hidden="true">
          {DAYS.map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
        {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be laid out as the month */}
        <div className={s.moons} ref={grid} role="group" aria-label="Nights in June 2027">
          {ALL.map((night) => {
            const taken = isTaken(pitch.id, night);
            const age = moonOn(night);
            const on = night >= from && night <= last;
            const named = moonName(age);
            return (
              <button
                key={night}
                type="button"
                data-night={night}
                disabled={taken}
                aria-pressed={on}
                aria-label={`Night of ${dayName(night)}${named ? `, ${named}` : ""}${taken ? ", taken" : ""}`}
                tabIndex={night === focus ? 0 : -1}
                style={night === 1 ? { gridColumnStart: MONTH_STARTS_ON + 1 } : undefined}
                data-first={night === from}
                data-last={night === last}
                data-weekend={isWeekend(night)}
                onClick={() => tap(night)}
                onKeyDown={walk}
              >
                <Moon age={age} />
                <span>{night}</span>
              </button>
            );
          })}
        </div>
        <p className={s.monthNote}>
          Friday and Saturday nights cost £{WEEKEND_EXTRA} more. Struck through means pitch{" "}
          {pitch.id} is taken.
        </p>
      </div>

      {done ? (
        <div className={s.ticket} ref={result} tabIndex={-1} data-done>
          <svg viewBox="-104 -96 208 142" aria-hidden="true">
            <g strokeLinejoin="round" strokeLinecap="round">
              <TentShapes shapes={smallTent(shownTent, true, -0.62, true)} />
            </g>
          </svg>
          <h3>{done.title}</h3>
          <p>{done.text}</p>
          <button type="button" className={s.button} onClick={() => setDone(null)}>
            Change something
          </button>
        </div>
      ) : (
        <form className={s.ticket} onSubmit={submit}>
          <div className={s.ticketHead}>
            <h3>Pitch {pitch.id}</h3>
            <a href="#pitches">Another pitch</a>
          </div>
          <p className={s.dates}>
            {dayName(from)} <span aria-hidden="true">→</span>
            <span className={s.hidden}> to </span> {dayName(from + nights)}
          </p>
          <fieldset className={s.tents}>
            <legend>Tent</legend>
            <div>
              {[
                ...HIRE.map((item) => ({ id: item.kind as TentKind | "own", name: item.name })),
                { id: "own" as const, name: "My own" },
              ].map((item) => (
                <label key={item.id}>
                  <input
                    type="radio"
                    name="tent"
                    checked={tent === item.id}
                    onChange={() => chooseTent(item.id)}
                  />
                  <span>
                    {item.id === "own" ? (
                      <svg viewBox="-82 -66 164 102" aria-hidden="true">
                        <path
                          className={s.ownTent}
                          d="M-60 26-14-44 0-22 14-44 60 26M-60 26H60M0-22-18 26M0-22 18 26"
                        />
                      </svg>
                    ) : (
                      <TentIcon kind={item.id} />
                    )}
                    {item.name}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className={s.party}>
            <Stepper
              label="Adults"
              note="two included"
              value={party.adults}
              min={1}
              max={6}
              onChange={(adults) => setParty({ ...party, adults })}
            />
            <Stepper
              label="Children"
              note="3 to 15"
              value={party.children}
              min={0}
              max={5}
              onChange={(children) => setParty({ ...party, children })}
            />
            <Stepper
              label="Dogs"
              note="on a lead"
              value={party.dogs}
              min={0}
              max={2}
              onChange={(dogs) => setParty({ ...party, dogs })}
            />
          </div>
          <dl className={s.sums}>
            {lines.map((line) => (
              <div key={line.label}>
                <dt>{line.label}</dt>
                <dd>£{line.sum}</dd>
              </div>
            ))}
            <div>
              <dt>Together</dt>
              <dd>£{total}</dd>
            </div>
          </dl>
          <div className={s.fields}>
            <label>
              First name
              <input name="name" autoComplete="given-name" required />
            </label>
            <label>
              Email
              <input name="email" type="email" autoComplete="email" required />
            </label>
          </div>
          <p className={s.hurdle} role="status">
            {hurdle ??
              `Room for ${sleeps(pitch.size) - party.adults - party.children} more on this pitch.`}
          </p>
          <button type="submit" className={s.button} disabled={hurdle !== null}>
            Book for £{total}
          </button>
        </form>
      )}
    </section>
  );
}
