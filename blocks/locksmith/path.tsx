"use client";

import { Phone, RotateCcw } from "lucide-react";
import { useRef } from "react";
import { Lock } from "./lock";
import { useLockout } from "./lockout";
import s from "./locksmith.module.css";
import {
  type Answers,
  DISTRICTS,
  NEW_LOCK,
  NIGHT,
  NIGHT_MINUTES,
  OPEN,
  PHONE,
  rangeText,
  TEL,
} from "./rules";

const QUESTIONS = [
  {
    id: "door",
    ask: "Is the door shut or locked?",
    options: [
      ["shut", "Only shut"],
      ["locked", "Locked"],
    ],
    hint: "Shut means it clicked behind you and nobody turned a key.",
  },
  {
    id: "key",
    ask: "Where is the key?",
    options: [
      ["inside", "Inside"],
      ["lost", "Lost or stolen"],
    ],
    hint: "If it is lost we also change the lock, so the old key opens nothing.",
  },
  {
    id: "hour",
    ask: "Is it day or night?",
    options: [
      ["day", "Day"],
      ["night", "Night or holiday"],
    ],
    hint: "Day is 7:00 to 19:00, weekends too. Bank holidays count as night.",
  },
] as const;

export function Path() {
  const { answers, setAnswers, district } = useLockout();
  const result = useRef<HTMLDivElement>(null);
  const { door, key, hour } = answers;
  const open = door && key && hour;
  const place = DISTRICTS.find((d) => d.name === district);

  const answer = (next: Answers) => {
    setAnswers(next);
    if (next.door && next.key && next.hour) {
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      requestAnimationFrame(() =>
        result.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" }),
      );
    }
  };

  return (
    <section className={s.path} id="price" aria-labelledby="path-title">
      <h2 id="path-title" className={s.hidden}>
        Three questions, one fixed price
      </h2>
      <div className={s.stage}>
        <Lock values={[door, key, hour]} />
        {QUESTIONS.map(({ id, ask, options, hint }) => (
          <fieldset key={id} className={s.question} aria-labelledby={`ask-${id}`}>
            <p className={s.ask} id={`ask-${id}`}>
              {ask}
            </p>
            <div className={s.options}>
              {options.map(([value, label]) => (
                <label key={value}>
                  <input
                    type="radio"
                    name={id}
                    checked={answers[id] === value}
                    onChange={() => answer({ ...answers, [id]: value })}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
            <p className={s.hint}>{hint}</p>
          </fieldset>
        ))}
        <div className={s.result} ref={result}>
          <p className={s.total} data-open={open ? "" : undefined} aria-live="polite">
            {rangeText(answers)}
          </p>
          {open ? (
            <>
              <dl className={s.sum}>
                <div>
                  <dt>Opening a {door} door</dt>
                  <dd>£{OPEN[door]}</dd>
                </div>
                {key === "lost" && (
                  <div>
                    <dt>New lock, three keys</dt>
                    <dd>£{NEW_LOCK}</dd>
                  </div>
                )}
                {hour === "night" && (
                  <div>
                    <dt>Night or holiday</dt>
                    <dd>£{NIGHT}</dd>
                  </div>
                )}
              </dl>
              <a className={s.call} href={TEL}>
                <Phone aria-hidden="true" />
                {PHONE}
              </a>
              <p className={s.say}>
                Say “{door}, key {key}
                {place && `, ${place.name}`}”.
                {place &&
                  ` We need about ${place.minutes + (hour === "night" ? NIGHT_MINUTES : 0)} minutes.`}
              </p>
              <button type="button" className={s.again} onClick={() => setAnswers({})}>
                <RotateCcw aria-hidden="true" />
                Start again
              </button>
            </>
          ) : (
            <>
              <p className={s.say}>
                Three answers make it one fixed price. VAT, the drive and parking are in it.
              </p>
              <a className={s.call} href={TEL}>
                <Phone aria-hidden="true" />
                {PHONE}
              </a>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
