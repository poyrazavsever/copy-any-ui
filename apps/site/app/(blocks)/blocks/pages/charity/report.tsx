"use client";

import { type FormEvent, useState } from "react";
import s from "./charity.module.css";

const states = ["Dry", "Dirty", "Broken handle", "Open and unsafe"];

export function Report() {
  const [state, setState] = useState(states[0]);
  const [place, setPlace] = useState("");

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPlace(String(new FormData(e.currentTarget).get("place")).trim() || "your village");
  };

  return (
    <section className={s.report} id="report" aria-labelledby="report-title">
      <h2 id="report-title">Know a well that stopped?</h2>
      {place ? (
        <div className={s.noted} role="status">
          <p>
            Noted: {place}, {state.toLowerCase()}. Somebody from the smithy will ring this week and
            ask for a photo.
          </p>
          <button type="button" onClick={() => setPlace("")}>
            Report another
          </button>
        </div>
      ) : (
        <form onSubmit={submit}>
          <fieldset>
            <legend>What is wrong with it</legend>
            {states.map((x) => (
              <label key={x}>
                <input
                  type="radio"
                  name="state"
                  value={x}
                  checked={state === x}
                  onChange={() => setState(x)}
                />
                <span>{x}</span>
              </label>
            ))}
          </fieldset>
          <label className={s.field}>
            Where it is
            <input name="place" autoComplete="off" placeholder="Village, lane or farm" required />
          </label>
          <label className={s.field}>
            Your phone
            <input name="phone" type="tel" autoComplete="tel" required />
          </label>
          <button type="submit" className={s.mint}>
            Tell the smithy
          </button>
        </form>
      )}
    </section>
  );
}
