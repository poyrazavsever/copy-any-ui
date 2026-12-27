"use client";

import { Minus, Plus, X } from "lucide-react";
import { type Ref, useState } from "react";
import s from "./balloon-rise.module.css";
import { mornings, PRICE } from "./mornings";

export function Booking({ ref, arrived }: { ref: Ref<HTMLDialogElement>; arrived: boolean }) {
  const [day, setDay] = useState(2);
  const [people, setPeople] = useState(2);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const morning = mornings[day];
  const count = Math.min(people, morning.left);

  return (
    <dialog
      ref={ref}
      className={s.booking}
      aria-labelledby="booking-title"
      onClose={() => setSent(false)}
      onPointerDown={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
        }}
      >
        <div className={s.head}>
          <h2 id="booking-title">
            {sent ? "Sleep early" : arrived ? "A soft landing" : "Pick a morning"}
          </h2>
          <button
            type="button"
            className={s.close}
            aria-label="Close"
            onClick={(e) => e.currentTarget.closest("dialog")?.close()}
          >
            <X aria-hidden="true" />
          </button>
        </div>
        {sent ? (
          <p className={s.sent} role="status">
            {count === 1 ? "One place is" : `${count} places are`} yours on Saturday {morning.id}.
            The van leaves the market square at {morning.van}. If the wind says no, we ring you by
            nine the night before and you pay nothing.
          </p>
        ) : (
          <>
            <p>
              {arrived ? "Now do it for real. " : ""}An hour in the air, breakfast in the field, the
              van brings you back.
            </p>
            <fieldset>
              <legend className={s.hidden}>Morning</legend>
              {mornings.map((m, i) => (
                <label key={m.id}>
                  <input
                    type="radio"
                    name="morning"
                    checked={day === i}
                    disabled={!m.left}
                    onChange={() => setDay(i)}
                  />
                  <span>
                    <b>Saturday {m.id}</b>
                    <span>Sunrise {m.sun}</span>
                    <span>{m.left ? `${m.left} left` : "Full"}</span>
                  </span>
                </label>
              ))}
            </fieldset>
            <div className={s.people}>
              <span id="people">People</span>
              <button
                type="button"
                aria-label="One less"
                disabled={count === 1}
                onClick={() => setPeople(count - 1)}
              >
                <Minus aria-hidden="true" />
              </button>
              <output aria-labelledby="people">{count}</output>
              <button
                type="button"
                aria-label="One more"
                disabled={count === morning.left}
                onClick={() => setPeople(count + 1)}
              >
                <Plus aria-hidden="true" />
              </button>
            </div>
            <label className={s.email}>
              <span>Email</span>
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="you@post.example"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <button type="submit" className={s.book}>
              Book for £{(count * PRICE).toLocaleString("en-GB")}
            </button>
          </>
        )}
      </form>
    </dialog>
  );
}
