"use client";

import { type FormEvent, useState } from "react";
import { Cart } from "./art";
import { PARTY } from "./data";
import s from "./ice-cream-parlour.module.css";

export function Party() {
  const [guests, setGuests] = useState(60);
  const [sent, setSent] = useState("");
  const price = PARTY.visit + guests * PARTY.guest;

  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setSent(String(form.get("name")).trim() || "you");
  }

  return (
    <section className={s.party} id="parties" aria-labelledby="icp-party">
      <div className={s.scene}>
        <Cart label="Our party cart: striped awning, four lidded tubs and two big wheels" />
      </div>
      <div className={s.hire}>
        <h2 id="icp-party">The cart comes to you</h2>
        <p>
          Two hours, eight flavours, two scoops a guest and one of us to do the scooping. It fits
          through a garden gate 90 cm wide.
        </p>
        {sent ? (
          <p className={s.sent} role="status">
            <strong>Thank you, {sent}.</strong> We will check the date and write back within two
            days. Nothing is booked or paid until then.
          </p>
        ) : (
          <form onSubmit={send}>
            <label className={s.guests} htmlFor="icp-guests">
              <span>
                <b>{guests}</b> guests
              </span>
              <output htmlFor="icp-guests">£{price}</output>
            </label>
            <input
              id="icp-guests"
              type="range"
              min={PARTY.min}
              max={PARTY.max}
              step={5}
              value={guests}
              aria-valuetext={`${guests} guests, ${price} pounds`}
              onChange={(e) => setGuests(Number(e.target.value))}
            />
            <p className={s.how}>
              £{PARTY.visit} for the visit and £{PARTY.guest} a guest, within 20 miles.
            </p>
            <label className={s.field}>
              Date
              <input type="date" name="date" required />
            </label>
            <label className={s.field}>
              Name
              <input type="text" name="name" autoComplete="name" required />
            </label>
            <label className={`${s.field} ${s.wide}`}>
              Email
              <input type="email" name="email" autoComplete="email" required />
            </label>
            <button type="submit" className={s.button}>
              Ask for this date
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
