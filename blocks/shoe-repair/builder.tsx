"use client";

import { X } from "lucide-react";
import { Boot } from "./boot";
import { DAYS, JOBS, lines, PARTS, ready, total } from "./jobs";
import s from "./shoe-repair.module.css";
import { useTicket } from "./ticket-context";

export function Builder() {
  const { part, picks, day, open, choose, setDay } = useTicket();
  const job = JOBS[part];
  const list = lines(picks);
  const due = ready(picks, day);

  return (
    <div className={s.bench} id="repair">
      <fieldset className={s.stage}>
        <legend className={s.hidden}>Which part is worn?</legend>
        <Boot part={part} picks={picks} onPick={open} />
        {PARTS.map((key) => (
          <button
            key={key}
            type="button"
            className={`${s.label} ${s[key]}`}
            aria-pressed={part === key}
            onClick={() => open(key)}
          >
            {JOBS[key].name}
          </button>
        ))}
      </fieldset>

      <div className={s.choice}>
        <h2>{job.name}</h2>
        <p className={s.sign}>{job.sign}</p>

        <fieldset className={s.materials}>
          <legend className={s.hidden}>Material for {job.name.toLowerCase()}</legend>
          {job.materials.map((m) => (
            <label key={`${part}-${m.id}`}>
              <input
                type="radio"
                name="sr-material"
                checked={picks[part] === m.id}
                onChange={() => choose(part, m.id)}
              />
              <span className={s.what}>
                <b>{m.name}</b>
                <span>{m.feel}</span>
              </span>
              <span className={s.cost}>
                <b>£{m.price}</b>
                <span>{m.lasts}</span>
              </span>
            </label>
          ))}
        </fieldset>

        <fieldset className={s.days}>
          <legend>You bring them on</legend>
          <div>
            {DAYS.map((name, i) => (
              <label key={name}>
                <input
                  type="radio"
                  name="sr-day"
                  checked={day === i}
                  onChange={() => setDay(i)}
                  aria-label={name}
                />
                <span aria-hidden="true">{name.slice(0, 3)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className={s.sum}>
          <ul aria-label="On your ticket">
            {list.map((line) => (
              <li key={line.part}>
                <button
                  type="button"
                  aria-label={`Remove ${line.name.toLowerCase()}`}
                  onClick={() => choose(line.part, null)}
                >
                  {line.name} £{line.material.price}
                  <X size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <div className={s.result} aria-live="polite">
            <p className={s.total}>£{total(picks)}</p>
            <p>
              {list.length === 0 ? (
                "Choose a material to see the price."
              ) : (
                <>
                  for the pair, <b>ready {due.day}</b>
                  <br />
                  {due.sameDay ? `at ${due.time} if here by 10:00` : `from ${due.time}`}
                </>
              )}
            </p>
          </div>
          <a className={s.go} href="#dropbox">
            Get your ticket
          </a>
        </div>
      </div>
    </div>
  );
}

/** On phones the price and the way to the ticket stay under the thumb. */
export function Dock() {
  const { picks, day } = useTicket();
  const due = ready(picks, day);
  const sum = total(picks);
  return (
    <div className={s.dock}>
      <p>
        <b>£{sum}</b>
        <span>{sum ? `${due.day} ${due.time}` : "Pick a repair"}</span>
      </p>
      <a href={sum ? "#ticket" : "#repair"}>{sum ? "Get your ticket" : "Choose"}</a>
    </div>
  );
}
