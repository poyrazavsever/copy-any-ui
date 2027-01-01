"use client";

import { ArrowRight } from "lucide-react";
import { type FormEvent, useState } from "react";
import { answerById, PARCELS, type Parcel, STAGES } from "./answers";
import s from "./help-centre.module.css";

const tidy = (text: string) => text.toUpperCase().replace(/[^A-Z0-9]/g, "");

/** Where is my parcel: three sample numbers stand in for your own service. */
export function Track() {
  const [number, setNumber] = useState("");
  const [error, setError] = useState("");
  const [parcel, setParcel] = useState<Parcel | null>(null);

  const look = (typed: string) => {
    const clean = tidy(typed);
    const found = PARCELS.find((item) => item.number === clean);
    setNumber(typed);
    setParcel(found ?? null);
    if (found) setError("");
    else if (!clean) setError("Type the number from your message.");
    else if (!/^LH\d{6}$/.test(clean)) setError("A number has the letters LH and six digits.");
    else setError("We do not know this number. Check the last digits.");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    look(number);
  };

  return (
    <section className={s.track} aria-labelledby="track-title">
      <h2 id="track-title">Where is my parcel?</h2>
      <form onSubmit={submit} noValidate>
        <label htmlFor="parcel-number">Parcel number</label>
        <div className={s.trackField}>
          <input
            id="parcel-number"
            value={number}
            autoComplete="off"
            spellCheck={false}
            placeholder="LH000000"
            aria-invalid={Boolean(error)}
            aria-describedby="parcel-help"
            onChange={(event) => {
              setNumber(event.target.value);
              setError("");
            }}
          />
          <button type="submit" aria-label="Find the parcel">
            <ArrowRight size={22} />
          </button>
        </div>
        <p
          id="parcel-help"
          className={error ? s.error : s.hintLine}
          role={error ? "alert" : undefined}
        >
          {error || "No number at hand? Try one of these:"}
        </p>
      </form>
      <div className={s.samples}>
        {PARCELS.map((item) => (
          <button
            key={item.number}
            type="button"
            aria-pressed={parcel?.number === item.number}
            onClick={() => look(item.number)}
          >
            {item.number}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {parcel && (
          <div className={s.found} key={parcel.number}>
            <h3>{parcel.title}</h3>
            <p>{parcel.text}</p>
            <ol>
              {STAGES.map((stage, index) => (
                <li
                  key={stage}
                  data-past={index <= parcel.stage}
                  aria-current={index === parcel.stage ? "step" : undefined}
                >
                  {stage}
                </li>
              ))}
            </ol>
            <a href={`#help/${parcel.answer}`}>{answerById(parcel.answer)?.title}</a>
          </div>
        )}
      </div>
    </section>
  );
}
