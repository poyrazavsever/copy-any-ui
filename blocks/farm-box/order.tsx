"use client";

import { Undo2 } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useBox } from "./box";
import { PLACES, SIZES, THURSDAYS, vegOf } from "./data";
import s from "./farm-box.module.css";
import { Heap } from "./heap";

const COUNT = ["No boxes", "One box", "Two boxes", "Three boxes", "Four boxes"];

export function Order() {
  const { size, setSize, slots, swap } = useBox();
  const [off, setOff] = useState<string[]>([]);
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const clean = code.toUpperCase().replace(/\s/g, "");
  const place = PLACES.find((p) => clean.startsWith(p.code));
  const weeks = THURSDAYS.filter((d) => !off.includes(d));
  const change = (run: () => void) => {
    run();
    setSent(false);
  };
  const send = (e: FormEvent) => {
    e.preventDefault();
    if (place && weeks.length) setSent(true);
  };

  return (
    <section className={s.order} id="order" aria-labelledby="order-title">
      <h2 id="order-title">What is in it this week</h2>
      <ul className={s.list}>
        {slots.map((o) => (
          <li key={o.base}>
            <Heap id={o.now} single />
            <b>{vegOf(o.now).name}</b>
            <span>{vegOf(o.now).amount}</span>
            {o.now !== o.base && (
              <button
                type="button"
                onClick={() => swap(o.base, o.base)}
                aria-label={`Put ${vegOf(o.base).name} back`}
              >
                <Undo2 aria-hidden="true" />
              </button>
            )}
          </li>
        ))}
      </ul>

      <form className={s.sheet} onSubmit={send}>
        <fieldset className={s.sizes}>
          <legend>How big?</legend>
          {SIZES.map((option) => (
            <label key={option.id}>
              <input
                type="radio"
                name="size"
                checked={option.id === size.id}
                onChange={() => change(() => setSize(option.id))}
              />
              <span>
                <b>{option.name}</b> {option.kinds} kinds, for {option.who}
              </span>
              <strong>£{option.price}</strong>
            </label>
          ))}
        </fieldset>

        <div className={s.where} id="drive">
          <label>
            Your postcode
            <input
              name="postcode"
              value={code}
              maxLength={8}
              required
              autoComplete="postal-code"
              onChange={(e) => change(() => setCode(e.target.value))}
            />
          </label>
          <div className={s.try}>
            or try{" "}
            {PLACES.map((p) => (
              <button key={p.code} type="button" onClick={() => change(() => setCode(p.code))}>
                {p.code}
              </button>
            ))}
          </div>
          <p aria-live="polite">
            {place ? (
              <>
                <b>{place.when}.</b> {place.name}. {place.note}
              </>
            ) : clean.length > 2 ? (
              <>
                <b>Not there yet.</b> You can fetch your box at the gate, Thursdays until 19:00. Our
                codes are OB1, OB2 and OB4.
              </>
            ) : (
              "We drive up to fifteen kilometres, no further. Delivery is in the price."
            )}
          </p>
        </div>

        <fieldset className={s.weeks}>
          <legend>Away for a week? Leave it out</legend>
          {THURSDAYS.map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={off.includes(d)}
              aria-label={`Leave out ${d}`}
              onClick={() =>
                change(() => setOff((o) => (o.includes(d) ? o.filter((x) => x !== d) : [...o, d])))
              }
            >
              <b>{d.split(" ")[0]}</b>
              {off.includes(d) ? "no box" : d.split(" ")[1]}
            </button>
          ))}
        </fieldset>

        <div className={s.sum}>
          <p>
            {COUNT[weeks.length]} in September
            <strong>£{weeks.length * size.price}</strong>
          </p>
          {sent && place ? (
            <p role="status" className={s.done}>
              <b>It is on the list.</b> First box {weeks[0]}, {place.when.split(",")[0]} at your
              door. You pay when it arrives.
            </p>
          ) : (
            <button type="submit" className={s.button} disabled={!weeks.length}>
              Start with the {size.name.toLowerCase()} box
            </button>
          )}
          <p className={s.stop}>
            Stop whenever you like: write before Tuesday noon and we do not pick for you.
          </p>
        </div>
      </form>
    </section>
  );
}
