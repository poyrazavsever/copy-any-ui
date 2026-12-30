"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./job-ad-trade.module.css";
import { bakery } from "./terms";

const BAKED = ["Yes, for a living", "A little, in a kitchen", "Only at home"];
const TRAVEL = ["On foot or by bike", "I drive", "Not sure yet"];

type Fields = { baked: string; travel: string; name: string; phone: string };
type Errors = Partial<Record<keyof Fields, string>>;

const digits = (phone: string) => phone.replace(/\D/g, "").length;

function check(f: Fields): Errors {
  const errors: Errors = {};
  if (!f.baked) errors.baked = "Pick the one that fits best.";
  if (!f.travel) errors.travel = "Pick one. “Not sure yet” is a fine answer.";
  if (!f.name.trim()) errors.name = "We need something to call you.";
  if (digits(f.phone) < 10) errors.phone = "Write the whole number, 10 digits or more.";
  return errors;
}

function Choice(props: {
  name: "baked" | "travel";
  question: string;
  options: string[];
  value: string;
  error?: string;
  onPick: (value: string) => void;
}) {
  return (
    <fieldset
      aria-describedby={props.error ? `job-ad-${props.name}-error` : undefined}
      className={s.question}
    >
      <legend>{props.question}</legend>
      <div className={s.options}>
        {props.options.map((option) => (
          <label key={option}>
            <input
              checked={props.value === option}
              name={`job-ad-${props.name}`}
              onChange={() => props.onPick(option)}
              type="radio"
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
      {props.error && (
        <p className={s.error} id={`job-ad-${props.name}-error`}>
          {props.error}
        </p>
      )}
    </fieldset>
  );
}

export function Apply() {
  const [fields, setFields] = useState<Fields>({ baked: "", travel: "", name: "", phone: "" });
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const errors = tried ? check(fields) : {};

  const set = (key: keyof Fields) => (value: string) => setFields((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    if (!sent) return;
    done.current?.focus({ preventScroll: true });
    done.current?.scrollIntoView({ block: "nearest" });
  }, [sent]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const wrong = Object.keys(check(fields))[0];
    setTried(true);
    /* Connect your own mailbox or form service here. */
    if (!wrong) setSent(true);
    else form.current?.querySelector<HTMLInputElement>(`[name="job-ad-${wrong}"]`)?.focus();
  };

  return (
    <div className={s.apply} id="job-ad-apply">
      <h3 className={s.title}>Three questions, no letter</h3>
      {sent ? (
        <div className={s.sent} ref={done} tabIndex={-1}>
          <p className={s.thanks}>Thank you, {fields.name.trim()}.</p>
          <p>
            Bronagh will ring {fields.phone.trim()} after 11:00, when the ovens are off, to choose a
            day for your trial shift.
          </p>
          <button onClick={() => setSent(false)} type="button">
            Change my answers
          </button>
        </div>
      ) : (
        <form noValidate onSubmit={submit} ref={form}>
          <Choice
            error={errors.baked}
            name="baked"
            onPick={set("baked")}
            options={BAKED}
            question="Have you baked before?"
            value={fields.baked}
          />
          <Choice
            error={errors.travel}
            name="travel"
            onPick={set("travel")}
            options={TRAVEL}
            question="There is no bus at 3:00. How would you get here?"
            value={fields.travel}
          />
          <fieldset className={s.question}>
            <legend>Who do we ring?</legend>
            <div className={s.inputs}>
              {(["name", "phone"] as const).map((key) => (
                <div key={key}>
                  <label htmlFor={`job-ad-${key}`}>
                    {key === "name" ? "Your name" : "Phone number"}
                  </label>
                  <input
                    aria-describedby={errors[key] ? `job-ad-${key}-error` : undefined}
                    aria-invalid={Boolean(errors[key])}
                    autoComplete={key === "name" ? "name" : "tel"}
                    id={`job-ad-${key}`}
                    name={`job-ad-${key}`}
                    onChange={(e) => set(key)(e.target.value)}
                    type={key === "name" ? "text" : "tel"}
                    value={fields[key]}
                  />
                  {errors[key] && (
                    <p className={s.error} id={`job-ad-${key}-error`}>
                      {errors[key]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </fieldset>
          <div className={s.send}>
            <button type="submit">Send my answers</button>
            <p>Or ring us after 11:00 on {bakery.phone}.</p>
          </div>
        </form>
      )}
    </div>
  );
}
