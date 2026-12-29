"use client";

import { useState } from "react";
import { HELP_PHONE } from "./data";
import s from "./saas-website-shop.module.css";

const ROTA = [
  { days: "Monday, Tuesday", who: "Bartu", does: "used to set up tills for corner shops" },
  { days: "Wednesday, Thursday", who: "Solveig", does: "sorts out domains and email" },
  { days: "Friday, Saturday", who: "Chidera", does: "ran a fabric stall for nine years" },
];
const CALLS = [
  { id: "mon", label: "Monday, 8:30", who: "Bartu" },
  { id: "wed", label: "Wednesday, 13:00", who: "Solveig" },
  { id: "fri", label: "Friday, 17:00", who: "Chidera" },
];

export function Person() {
  const [call, setCall] = useState(CALLS[0]);
  const [phone, setPhone] = useState("");
  const [state, setState] = useState<"open" | "wrong" | "done">("open");

  return (
    <section className={s.person} id="help" aria-labelledby="person-title">
      <h2 id="person-title">Stuck? A person picks up</h2>
      <a className={s.number} href={`tel:${HELP_PHONE.replace(" ", "")}`}>
        {HELP_PHONE}
      </a>
      <div className={s.personRow}>
        <dl className={s.rota}>
          {ROTA.map((x) => (
            <div key={x.who}>
              <dt>{x.days}</dt>
              <dd>
                <b>{x.who}</b>, who {x.does}
              </dd>
            </div>
          ))}
          <div>
            <dt>All six days</dt>
            <dd>8:00 to 18:00, no menu to press through</dd>
          </div>
        </dl>
        {state === "done" ? (
          <div className={s.callDone} role="status">
            <h3>
              {call.who} will ring you on {call.label}
            </h3>
            <p>The number we wrote down is {phone}.</p>
            <button type="button" className={s.outline} onClick={() => setState("open")}>
              Change it
            </button>
          </div>
        ) : (
          <form
            className={s.call}
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              setState(phone.replace(/\D/g, "").length >= 7 ? "done" : "wrong");
            }}
          >
            <h3>Or let us ring you</h3>
            <fieldset className={s.times}>
              <legend>Next week</legend>
              {CALLS.map((x) => (
                <label key={x.id}>
                  <input
                    type="radio"
                    name="tw-call"
                    checked={call.id === x.id}
                    onChange={() => setCall(x)}
                  />
                  <span>{x.label}</span>
                </label>
              ))}
            </fieldset>
            <div className={s.ask}>
              <label htmlFor="tw-phone">Your phone number</label>
              <input
                id="tw-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                aria-invalid={state === "wrong" || undefined}
                aria-describedby="tw-phone-help"
                onChange={(e) => {
                  setPhone(e.target.value);
                  setState("open");
                }}
              />
              <button type="submit" className={s.solid}>
                Ring me
              </button>
              <p id="tw-phone-help" role="status">
                {state === "wrong" ? "That number looks too short." : ""}
              </p>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
