"use client";

import { Minus, Plus, X } from "lucide-react";
import { useRef, useState } from "react";
import s from "./anamorph-hero.module.css";

const PRICE = 14;
const days = ["Thursday 3", "Friday 4", "Saturday 5", "Sunday 6"];

export function Ticket() {
  const card = useRef<HTMLDialogElement>(null);
  const [day, setDay] = useState(days[2]);
  const [count, setCount] = useState(2);
  const [held, setHeld] = useState(false);

  return (
    <>
      <button
        type="button"
        className={s.buy}
        onClick={() => {
          setHeld(false);
          card.current?.showModal();
        }}
      >
        Day ticket, £{PRICE}
      </button>
      <dialog
        ref={card}
        className={s.card}
        aria-labelledby="askew-card"
        onPointerDown={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setHeld(true);
          }}
        >
          <h2 id="askew-card">{held ? "See you there" : "Which day?"}</h2>
          <button
            type="button"
            className={s.close}
            aria-label="Close"
            onClick={() => card.current?.close()}
          >
            <X aria-hidden="true" />
          </button>
          {held ? (
            <p role="status">
              {count === 1 ? "One ticket is" : `${count} tickets are`} held for {day} June. Pay £
              {count * PRICE} at the door, any time from ten.
            </p>
          ) : (
            <>
              <fieldset>
                <legend className={s.hidden}>Day in June</legend>
                {days.map((d) => (
                  <label key={d}>
                    <input type="radio" name="day" checked={d === day} onChange={() => setDay(d)} />
                    <span>{d}</span>
                  </label>
                ))}
              </fieldset>
              <div className={s.count}>
                <span>Tickets</span>
                <button
                  type="button"
                  aria-label="One less"
                  disabled={count === 1}
                  onClick={() => setCount(count - 1)}
                >
                  <Minus aria-hidden="true" />
                </button>
                <b aria-live="polite">{count}</b>
                <button
                  type="button"
                  aria-label="One more"
                  disabled={count === 8}
                  onClick={() => setCount(count + 1)}
                >
                  <Plus aria-hidden="true" />
                </button>
              </div>
              <button type="submit" className={s.buy}>
                Hold for £{count * PRICE}
              </button>
            </>
          )}
        </form>
      </dialog>
    </>
  );
}
