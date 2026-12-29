"use client";

import { useState } from "react";
import { byId, LANGUAGES, type Lang } from "./data";
import s from "./language-school.module.css";

const PEOPLE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const WEEKS = [5, 10, 20];
const rate = (people: number) => (people > 8 ? 140 : 110);

/** The enquiry is one sentence with four gaps; the price underneath follows it. */
export function Company() {
  const [people, setPeople] = useState(6);
  const [lang, setLang] = useState<Lang>("de");
  const [weeks, setWeeks] = useState(10);
  const [sent, setSent] = useState(false);
  const total = rate(people) * weeks;
  const head = rate(people) / people;

  return (
    <section className={s.company} id="companies" aria-labelledby="company-title">
      <h2 id="company-title">We also come to your office</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
        }}
        onChange={() => setSent(false)}
      >
        <p className={s.gaps}>
          There are{" "}
          <select
            aria-label="How many people"
            value={people}
            onChange={(e) => setPeople(Number(e.target.value))}
          >
            {PEOPLE.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>{" "}
          of us, we want to learn{" "}
          <select
            aria-label="Language"
            value={lang}
            onChange={(e) => setLang(e.target.value as Lang)}
          >
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>{" "}
          once a week for{" "}
          <select
            aria-label="How many weeks"
            value={weeks}
            onChange={(e) => setWeeks(Number(e.target.value))}
          >
            {WEEKS.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>{" "}
          weeks.
        </p>
        <div className={s.quote}>
          <p className={s.price} aria-live="polite">
            <b>£{total.toLocaleString("en-GB")}</b>
            <span>
              {weeks} lessons of 90 minutes at £{rate(people)}, about £{head.toFixed(2)} a head each
              time
            </span>
          </p>
          <div className={s.send}>
            <label htmlFor="work-email">
              Work email
              <input id="work-email" type="email" name="email" autoComplete="email" required />
            </label>
            <button type="submit" className={s.button}>
              Send us the sentence
            </button>
          </div>
          <p className={s.small} role="status">
            {sent
              ? `Got it. ${byId(lang).first} will write to you within two working days.`
              : "Between 8:00 and 17:00, anywhere in Addlestow. Books and travel are in the price."}
          </p>
        </div>
      </form>
    </section>
  );
}
