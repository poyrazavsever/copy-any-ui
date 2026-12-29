"use client";

import { useState } from "react";
import s from "./saas-delivery-route.module.css";
import { clock, MINUTES_PER_DROP, PLANNED, STOP, schedule } from "./town";

const VISITS = schedule(PLANNED).visits;
const PLACE = VISITS.findIndex((v) => v.id === "A");
/** Told to the nearest five minutes: nobody promises 07:54. */
const DUE = Math.round(VISITS[PLACE].arrive / 5) * 5;
const CAFE = STOP.A;
/** Sent when the van leaves the stop three before: two more, then this one. */
const NEAR = VISITS[PLACE - 3].arrive + MINUTES_PER_DROP;

const MOMENTS = [
  { id: "eve", label: "The evening before", sent: "Wednesday, 17:00" },
  { id: "go", label: "When the van leaves", sent: "Thursday, 07:00" },
  { id: "near", label: "Two stops away", sent: `Thursday, ${clock(NEAR)}` },
] as const;
const WIDTHS = [10, 20, 40];

export function Message() {
  const [moment, setMoment] = useState<(typeof MOMENTS)[number]>(MOMENTS[0]);
  const [width, setWidth] = useState(20);
  const slot = (
    <b>
      between {clock(DUE - width / 2)} and {clock(DUE + width / 2)}
    </b>
  );

  return (
    <section className={s.message} id="message" aria-labelledby="message-title">
      <h2 id="message-title">Nobody rings to ask where the bread is</h2>
      <div className={s.bubble} aria-live="polite">
        {moment.id === "eve" && (
          <p>
            Hello {CAFE.who}, your {CAFE.load} from Fern &amp; Rye will be with you tomorrow {slot}.
          </p>
        )}
        {moment.id === "go" && (
          <p>
            Good morning {CAFE.who}. The van has just left with your {CAFE.load}. Expect us {slot}.
          </p>
        )}
        {moment.id === "near" && (
          <p>
            Nearly there, {CAFE.who}. Two more stops and then you, <b>at about {clock(DUE)}</b>.
          </p>
        )}
        <small>
          Text to {CAFE.name}. {moment.sent}
        </small>
      </div>
      <div className={s.settings}>
        <fieldset>
          <legend>Send it</legend>
          {MOMENTS.map((m) => (
            <label key={m.id}>
              <input
                type="radio"
                name="moment"
                checked={moment.id === m.id}
                onChange={() => setMoment(m)}
              />
              {m.label}
            </label>
          ))}
        </fieldset>
        <fieldset disabled={moment.id === "near"}>
          <legend>Promise a window of</legend>
          {WIDTHS.map((w) => (
            <label key={w}>
              <input type="radio" name="width" checked={width === w} onChange={() => setWidth(w)} />
              {w} minutes
            </label>
          ))}
        </fieldset>
      </div>
    </section>
  );
}
