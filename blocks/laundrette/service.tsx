"use client";

import { Check, Minus, Plus } from "lucide-react";
import { useState } from "react";
import s from "./laundrette.module.css";
import { pounds } from "./machines";

const BAGS = [
  { id: "small", name: "Small bag", upTo: "up to 6 kilos", price: 1400 },
  { id: "medium", name: "Medium bag", upTo: "up to 10 kilos", price: 2000 },
  { id: "large", name: "Large bag", upTo: "up to 16 kilos", price: 2900 },
  { id: "duvet", name: "One duvet", upTo: "any size, dried right through", price: 1800 },
];
const SHIRT = 220;
const DROPS = [
  { id: "today", name: "Today by 18:00", ready: "tomorrow, Wednesday, at 12:00" },
  { id: "wed", name: "Wednesday by 11:00", ready: "Wednesday at 17:00" },
  { id: "thu", name: "Thursday by 11:00", ready: "Thursday at 17:00" },
  { id: "fri", name: "Friday by 11:00", ready: "Friday at 17:00" },
];

export function Service() {
  const [bag, setBag] = useState(BAGS[1]);
  const [shirts, setShirts] = useState(0);
  const [drop, setDrop] = useState(DROPS[0]);
  const [name, setName] = useState("");
  const [booked, setBooked] = useState(false);
  const total = pounds(bag.price + shirts * SHIRT);
  const count = (n: number) => {
    setShirts(Math.max(0, Math.min(20, n)));
    setBooked(false);
  };

  return (
    <section className={s.service} id="service" aria-labelledby="service-title">
      <div className={s.serviceIntro}>
        <h2 id="service-title">Or leave the bag with us</h2>
        <p>
          Aziza and Bertil wash it, dry it and fold it. Whites stay with whites. Bring it before
          11:00 and it is ready the same afternoon.
        </p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setBooked(true);
        }}
        onChange={() => setBooked(false)}
      >
        <fieldset className={s.bags}>
          <legend className={s.hidden}>Size of your bag</legend>
          {BAGS.map((b) => (
            <label key={b.id}>
              <input type="radio" name="bag" checked={b.id === bag.id} onChange={() => setBag(b)} />
              <span className={s.dot} aria-hidden="true" />
              <span className={s.bagName}>{b.name}</span>
              <span className={s.upTo}>{b.upTo}</span>
              <span className={s.price}>{pounds(b.price)}</span>
            </label>
          ))}
        </fieldset>
        <div className={s.shirts}>
          <span className={s.bagName}>Shirts, ironed</span>
          <span className={s.upTo}>{pounds(SHIRT)} each, on a hanger</span>
          <span className={s.stepper}>
            <button
              type="button"
              aria-label="One shirt less"
              disabled={shirts === 0}
              onClick={() => count(shirts - 1)}
            >
              <Minus size={20} />
            </button>
            <output aria-label="Shirts">{shirts}</output>
            <button
              type="button"
              aria-label="One shirt more"
              disabled={shirts === 20}
              onClick={() => count(shirts + 1)}
            >
              <Plus size={20} />
            </button>
          </span>
        </div>
        <div className={s.fields}>
          <label>
            I drop it off
            <select
              value={drop.id}
              onChange={(e) => setDrop(DROPS.find((d) => d.id === e.target.value) ?? DROPS[0])}
            >
              {DROPS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Name on the bag
            <input
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
        </div>
        <div className={s.booking}>
          <p>
            <b data-total>{total}</b>
            <span>Ready {drop.ready}</span>
          </p>
          <button type="submit" className={s.book} data-done={booked}>
            {booked ? (
              <>
                <Check size={22} /> Booked
              </>
            ) : (
              "Book the drop-off"
            )}
          </button>
        </div>
        <p className={s.thanks} role="status">
          {booked &&
            `Thank you, ${name}. A tag with your name is waiting. Pay ${total} when you collect.`}
        </p>
      </form>
    </section>
  );
}
