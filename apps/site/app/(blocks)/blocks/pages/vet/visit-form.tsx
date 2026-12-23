"use client";

import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import s from "./vet.module.css";

const KINDS = ["Dog", "Cat", "Rabbit", "Other"];
export const VETS = ["Anyone", "Ines", "Tom", "Maren"];

/** Fills in the form from a card elsewhere on the page, then lets the link scroll to it. */
export function AskFor(props: { kind?: string; vet?: string; children: ReactNode }) {
  const { kind, vet, children } = props;
  return (
    // biome-ignore lint/a11y/useValidAnchor: it does navigate to #visit, the click only prefills the form
    <a
      href="#visit"
      onClick={() => dispatchEvent(new CustomEvent("heel:pick", { detail: { kind, vet } }))}
    >
      {children}
    </a>
  );
}

export function VisitForm() {
  const [kind, setKind] = useState("Dog");
  const [vet, setVet] = useState("Anyone");
  const [sent, setSent] = useState<{ pet: string; day: string } | null>(null);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pick = (event: Event) => {
      const { detail } = event as CustomEvent<{ kind?: string; vet?: string }>;
      if (detail.kind) setKind(detail.kind);
      if (detail.vet) setVet(detail.vet);
      setSent(null);
    };
    addEventListener("heel:pick", pick);
    return () => removeEventListener("heel:pick", pick);
  }, []);
  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSent({ pet: String(data.get("pet")).trim(), day: String(data.get("day")) });
  };

  if (sent) {
    return (
      <div className={s.form} ref={done} tabIndex={-1}>
        <h3>We look forward to meeting {sent.pet}.</h3>
        <p>
          We will ring you back with a time for {sent.day}
          {vet === "Anyone" ? "" : `, with ${vet}`}. Bring any old papers, and something tasty.
        </p>
        <button type="button" onClick={() => setSent(null)}>
          Ask for another
        </button>
      </div>
    );
  }
  return (
    <form className={s.form} onSubmit={submit}>
      <fieldset>
        <legend>Who is coming?</legend>
        {KINDS.map((name) => (
          <label key={name}>
            <input
              type="radio"
              name="kind"
              checked={kind === name}
              onChange={() => setKind(name)}
            />
            <span>{name}</span>
          </label>
        ))}
      </fieldset>
      <div className={s.fields}>
        <label>
          Their name
          <input name="pet" required autoComplete="off" />
        </label>
        <label>
          Your phone number
          <input name="phone" type="tel" required autoComplete="tel" />
        </label>
        <label>
          Day
          <select name="day" defaultValue="Monday">
            {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((day) => (
              <option key={day}>{day}</option>
            ))}
          </select>
        </label>
        <label>
          Vet
          <select name="vet" value={vet} onChange={(event) => setVet(event.target.value)}>
            {VETS.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>
      <button type="submit">Ask for a visit</button>
    </form>
  );
}
