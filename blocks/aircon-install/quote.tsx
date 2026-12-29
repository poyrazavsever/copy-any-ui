"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./aircon-install.module.css";
import { useRoom } from "./room-context";
import { describeRoom, pounds } from "./sum";

const INCLUDED = [
  ["Indoor and outdoor unit", "included"],
  ["Up to 4 m of pipe", "included"],
  ["Electrician and certificate", "included"],
  ["Each further metre of pipe", "£45"],
  ["Outdoor unit above the ground floor", "from £140"],
];

export function Quote() {
  const { room, result } = useRoom();
  const [sent, setSent] = useState<{ name: string; when: string } | null>(null);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSent({ name: String(data.get("name")).trim(), when: String(data.get("when")) });
  }

  return (
    <section className={s.quote} id="quote" aria-labelledby="quote-title">
      <h2 id="quote-title">Have it measured for free</h2>

      <div className={s.order}>
        <p className={s.orderRoom}>{describeRoom(room)}</p>
        <dl>
          <div className={s.orderMain}>
            <dt>{result.unit.kw.toFixed(1)} kW wall unit, fitted</dt>
            <dd>{pounds(result.unit.price)}</dd>
          </div>
          {INCLUDED.map(([what, cost]) => (
            <div key={what}>
              <dt>{what}</dt>
              <dd>{cost}</dd>
            </div>
          ))}
        </dl>
        <a href="#top">Change the room</a>
      </div>

      {sent ? (
        <div className={s.sent} ref={done} tabIndex={-1} role="status">
          <h3>Thank you, {sent.name}.</h3>
          <p>
            Yusra will ring within one working day to agree a day, in the {sent.when}. The visit
            takes half an hour, and you owe nothing if you decide against it.
          </p>
          <button type="button" className={s.buttonLine} onClick={() => setSent(null)}>
            Send another room
          </button>
        </div>
      ) : (
        <form className={s.form} onSubmit={submit}>
          <label>
            Your name
            <input name="name" autoComplete="name" required pattern=".*\S.*" />
          </label>
          <label>
            Phone
            <input name="phone" type="tel" autoComplete="tel" required pattern="[0-9+ ()\-]{7,}" />
          </label>
          <label>
            Postcode
            <input name="postcode" autoComplete="postal-code" required pattern=".*\S.*" />
          </label>
          <label>
            The home is
            <select name="home" defaultValue="mine">
              <option value="mine">my own</option>
              <option value="rented">rented</option>
            </select>
          </label>
          <fieldset>
            <legend>Visit in the</legend>
            <div className={s.choices}>
              {["morning", "afternoon"].map((when) => (
                <label key={when}>
                  <input
                    type="radio"
                    name="when"
                    value={when}
                    defaultChecked={when === "morning"}
                  />
                  <span>{when}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <button type="submit" className={s.button}>
            Ask for a visit
          </button>
        </form>
      )}
    </section>
  );
}
