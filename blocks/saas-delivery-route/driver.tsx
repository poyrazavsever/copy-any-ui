"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./saas-delivery-route.module.css";
import { BASE, clock, MINUTES_PER_DROP, PLANNED, STOP, schedule, where } from "./town";

const ROUND = schedule(PLANNED);

export function Driver() {
  const [names, setNames] = useState(["Paulo", "Ravindra"]);
  const [there, setThere] = useState(false);
  const [name, setName] = useState("");
  const [wrong, setWrong] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);

  const visit = ROUND.visits[names.length];
  const stop = visit && STOP[visit.id];
  const [x, y] = where(visit?.id ?? BASE);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the focus follows each step
  useEffect(() => {
    if (!moved.current) return;
    (there ? field.current : action.current)?.focus({ preventScroll: true });
  }, [there, names.length]);

  function hand(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setWrong(true);
      field.current?.focus();
      return;
    }
    setNames([...names, name.trim()]);
    setName("");
    setThere(false);
  }

  return (
    <section className={s.driver} id="driver" aria-labelledby="driver-title">
      <div className={s.driverText}>
        <h2 id="driver-title">The driver sees one stop at a time</h2>
        <p>Where to go, what to carry, which door. A typed name is the proof.</p>
      </div>

      <div className={s.phone}>
        <svg viewBox={`${x - 170} ${y - 95} 340 190`} aria-hidden="true">
          <use href="#homeby-town" />
          <use href="#homeby-loop" strokeWidth="8" />
          <circle cx={x} cy={y} r="17" className={s.phonePin} />
          <text x={x} y={y + 6.5} textAnchor="middle" className={s.phoneLetter}>
            {visit?.id}
          </text>
        </svg>
        <div className={s.screen}>
          {stop ? (
            <>
              <p className={s.count}>
                Stop {names.length + 1} of 10, due {clock(visit.arrive)}
              </p>
              <h3>{stop.name}</h3>
              <p>{stop.street}</p>
              <p className={s.load}>
                <b>{stop.load}</b>
                {stop.note}
              </p>
              {there ? (
                <form onSubmit={hand} noValidate>
                  <label htmlFor="taken-by">Who took it?</label>
                  <input
                    ref={field}
                    id="taken-by"
                    value={name}
                    maxLength={24}
                    autoComplete="off"
                    aria-invalid={wrong}
                    aria-describedby={wrong ? "taken-wrong" : undefined}
                    onChange={(e) => {
                      setName(e.target.value);
                      setWrong(false);
                    }}
                  />
                  {wrong && <p id="taken-wrong">Type a first name.</p>}
                  <button type="submit">Handed over</button>
                </form>
              ) : (
                <button
                  ref={action}
                  type="button"
                  onClick={() => {
                    moved.current = true;
                    setThere(true);
                  }}
                >
                  I am at the door
                </button>
              )}
            </>
          ) : (
            <>
              <p className={s.count}>All ten handed over</p>
              <h3>Drive home</h3>
              <p>Back at the bakery by {clock(ROUND.home)}.</p>
              <button ref={action} type="button" onClick={() => setNames([])}>
                Start the round again
              </button>
            </>
          )}
        </div>
      </div>

      <div className={s.log}>
        <h3>What the shop sees</h3>
        <ol>
          {ROUND.visits.map((v, i) => (
            <li
              key={v.id}
              data-done={i < names.length || undefined}
              aria-current={i === names.length ? "step" : undefined}
            >
              <span>{clock(v.arrive + (i < names.length ? MINUTES_PER_DROP : 0))}</span>
              <span>{STOP[v.id].name}</span>
              <span>{i < names.length ? names[i] : i === names.length ? "Next" : ""}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
