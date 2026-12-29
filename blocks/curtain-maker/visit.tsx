"use client";

import { useState } from "react";
import s from "./curtain-maker.module.css";
import { useOrder } from "./order";
import { clothOf, quote } from "./shop";

const SLOTS = ["Tuesday morning", "Wednesday afternoon", "Thursday evening", "Saturday morning"];

export function Visit() {
  const { order } = useOrder();
  const [slot, setSlot] = useState(SLOTS[0]);
  const [sent, setSent] = useState("");
  const pair = `${clothOf(order.cloth).name.toLowerCase()}, ${order.width} × ${order.drop} cm, £${quote(order).total.toFixed(2)}`;

  if (sent) {
    return (
      <div className={s.done} role="status">
        <h3>Thank you, {sent}</h3>
        <p>
          We have you down for {slot}. Anselm rings the day before to agree the hour, and brings
          your choice: {pair}.
        </p>
        <button type="button" className={s.plain} onClick={() => setSent("")}>
          Change the visit
        </button>
      </div>
    );
  }

  return (
    <form
      className={s.form}
      onSubmit={(e) => {
        e.preventDefault();
        setSent(String(new FormData(e.currentTarget).get("name")).trim() || "neighbour");
      }}
    >
      <fieldset className={s.slots}>
        <legend>When may we come?</legend>
        {SLOTS.map((name) => (
          <label key={name}>
            <input
              type="radio"
              name="slot"
              checked={slot === name}
              onChange={() => setSlot(name)}
            />
            <span>{name}</span>
          </label>
        ))}
      </fieldset>
      <label className={s.field}>
        Name
        <input name="name" autoComplete="name" required />
      </label>
      <label className={s.field}>
        Phone
        <input name="phone" type="tel" autoComplete="tel" required />
      </label>
      <p>We bring your choice from above: {pair}.</p>
      <button type="submit" className={s.button}>
        Book the visit, £25
      </button>
    </form>
  );
}
