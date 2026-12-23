"use client";

import { type FormEvent, useState } from "react";
import { Calendar } from "./calendar";
import { label, ROOMS, THIRD_GUEST, WEEKEND_EXTRA } from "./data";
import s from "./hotel.module.css";
import { useStay } from "./stay";

export function Desk() {
  const { from, to, nights, weekend, guests, setGuests, room, setRoom, total } = useStay();
  const [sent, setSent] = useState("");
  const chosen = ROOMS.find((r) => r.id === room) ?? ROOMS[0];

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (to === null) return;
    setSent(String(new FormData(e.currentTarget).get("email")));
  }

  if (sent && to !== null)
    return (
      <div className={s.sent} role="status">
        <p>We will keep the light on.</p>
        <p>
          {label(from)} to {label(to)}, {guests} {guests === 1 ? "guest" : "guests"}, €{total}. A
          confirmation is on its way to {sent}. You pay when you leave.
        </p>
        <button type="button" className={s.pill} onClick={() => setSent("")}>
          Change something
        </button>
      </div>
    );

  return (
    <form className={s.desk} onSubmit={submit}>
      <Calendar />
      <div className={s.deskSide}>
        <fieldset className={s.pickRoom}>
          <legend>Room</legend>
          {ROOMS.map((r) => (
            <label key={r.id}>
              <input
                type="radio"
                name="room"
                value={r.id}
                checked={room === r.id}
                onChange={() => setRoom(r.id)}
              />
              <span>{r.lines[1]}</span>
              <small>€{r.price}</small>
            </label>
          ))}
        </fieldset>
        <fieldset className={s.pickGuests}>
          <legend>Guests</legend>
          {[1, 2, 3].map((n) => (
            <label key={n}>
              <input
                type="radio"
                name="guests"
                value={n}
                checked={guests === n}
                onChange={() => setGuests(n)}
              />
              <span>{n}</span>
            </label>
          ))}
        </fieldset>
        <div className={s.sum} aria-live="polite">
          {to === null ? (
            <p>Arriving {label(from)}. Now pick the day you leave.</p>
          ) : (
            <>
              <dl>
                <div>
                  <dt>
                    {nights} {nights === 1 ? "night" : "nights"} at €{chosen.price}
                  </dt>
                  <dd>€{nights * chosen.price}</dd>
                </div>
                {weekend > 0 && (
                  <div>
                    <dt>Friday and Saturday</dt>
                    <dd>€{weekend * WEEKEND_EXTRA}</dd>
                  </div>
                )}
                {guests > 2 && (
                  <div>
                    <dt>Third guest</dt>
                    <dd>€{nights * THIRD_GUEST}</dd>
                  </div>
                )}
              </dl>
              <strong>€{total}</strong>
            </>
          )}
        </div>
        <div className={s.send}>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            aria-label="Your email"
            placeholder="Your email"
          />
          <button type="submit" className={s.pill} disabled={to === null}>
            Hold my room
          </button>
        </div>
      </div>
    </form>
  );
}
