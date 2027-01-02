"use client";

import { Phone, Plus } from "lucide-react";
import { type KeyboardEvent, useState } from "react";
import { Figure } from "./figure";
import s from "./treatment-cards.module.css";
import { PHONE, type Treatment } from "./treatments";

type Props = {
  treatment: Treatment;
  open: boolean;
  onToggle: () => void;
  onKeyDown: (event: KeyboardEvent) => void;
};

export function Panel({ treatment, open, onToggle, onKeyDown }: Props) {
  const { id, name, lead, feels, avoid, sessions } = treatment;
  const [minutes, setMinutes] = useState(sessions[0].minutes);
  const session = sessions.find((one) => one.minutes === minutes) ?? sessions[0];

  return (
    <article className={s.panel} data-part={id} data-open={open}>
      <div className={s.head}>
        <h3>
          <button
            type="button"
            id={`treatment-${id}`}
            aria-expanded={open}
            aria-controls={`treatment-${id}-detail`}
            onClick={onToggle}
            onKeyDown={onKeyDown}
          >
            <span className={s.name}>{name}</span>
            <Plus className={s.plus} aria-hidden="true" strokeWidth={1.5} />
          </button>
        </h3>
        <p className={s.from}>from £{sessions[0].price}</p>
        <Figure name={id} open={open} />
      </div>

      <section
        className={s.fold}
        id={`treatment-${id}-detail`}
        aria-labelledby={`treatment-${id}`}
        inert={!open}
      >
        <div className={s.detail}>
          <p className={s.lead}>{lead}</p>

          <div className={s.cost}>
            <p className={s.price} aria-live="polite">
              £{session.price}
              <span className={s.hidden}> for {session.minutes} minutes</span>
            </p>
            <fieldset className={s.lengths}>
              <legend className={s.hidden}>Length of the session</legend>
              {sessions.map((one) => (
                <label key={one.minutes}>
                  <input
                    type="radio"
                    name={`treatment-${id}-minutes`}
                    checked={one.minutes === minutes}
                    onChange={() => setMinutes(one.minutes)}
                  />
                  <span>{one.minutes} min</span>
                </label>
              ))}
            </fieldset>
          </div>

          <div className={s.notes}>
            <h4>How it feels</h4>
            <p>{feels}</p>
            <h4>When not to come</h4>
            <p>{avoid}</p>
          </div>

          <a className={s.call} href={PHONE.href}>
            <Phone aria-hidden="true" strokeWidth={1.75} />
            Book on {PHONE.label}
          </a>
        </div>
      </section>
    </article>
  );
}
