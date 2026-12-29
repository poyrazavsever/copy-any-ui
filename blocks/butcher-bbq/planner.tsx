"use client";

import { ArrowLeftRight } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { Thumb } from "./art";
import s from "./butcher-bbq.module.css";
import {
  EXTRA_IDS,
  EXTRAS,
  type Guests,
  type Hunger,
  LIMITS,
  type Line,
  pounds,
  weight,
} from "./food";
import { useOrder } from "./order";
import { land } from "./sear";
import { Stepper } from "./stepper";

const WHO: [keyof Guests, string][] = [
  ["adults", "Adults"],
  ["children", "Children"],
  ["noMeat", "No meat"],
];
const HUNGER: [Hunger, string][] = [
  ["light", "A little"],
  ["normal", "Hungry"],
  ["wolf", "Like wolves"],
];
const SLOTS = [
  "Friday, 14:00 to 16:00",
  "Friday, 16:00 to 18:00",
  "Saturday, 7:30 to 9:00",
  "Saturday, 9:00 to 10:30",
  "Saturday, 10:30 to 12:00",
];

export function Controls() {
  const { guests, setGuest, hunger, setHunger } = useOrder();
  return (
    <div className={s.controls}>
      <div className={s.guests}>
        {WHO.map(([who, label]) => (
          <div key={who}>
            <span aria-hidden="true">{label}</span>
            <Stepper
              label={label}
              value={guests[who]}
              min={LIMITS[who][0]}
              max={LIMITS[who][1]}
              onChange={(n) => setGuest(who, n)}
            />
          </div>
        ))}
      </div>
      <fieldset className={s.hunger}>
        <legend>How hungry</legend>
        <div>
          {HUNGER.map(([id, label]) => (
            <label key={id}>
              <input
                type="radio"
                name="hunger"
                checked={hunger === id}
                onChange={() => setHunger(id)}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

function OrderLine({ line }: { line: Line }) {
  const { swap } = useOrder();
  const row = useRef<HTMLTableRowElement>(null);
  const last = useRef(line.food.id);
  const { food, other, pieces } = line;

  useEffect(() => {
    if (last.current === food.id) return;
    last.current = food.id;
    const svg = row.current?.querySelector("svg");
    if (svg) land(svg);
  }, [food.id]);

  return (
    <tr ref={row}>
      <td className={s.thumbCell}>
        <Thumb food={food} />
      </td>
      <th scope="row">
        <span>
          <b>{pieces}</b> {pieces === 1 ? food.one : food.many}
        </span>
        <button type="button" onClick={() => swap(line.row)}>
          <ArrowLeftRight size={15} strokeWidth={2.25} aria-hidden="true" />
          Swap for {other.many}
        </button>
      </th>
      <td>
        {weight(line.grams)}
        <small>{line.each} g each</small>
      </td>
      <td>{pounds(line.pence)}</td>
    </tr>
  );
}

function Pickup() {
  const { total } = useOrder();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [slot, setSlot] = useState(SLOTS[3]);
  const [sent, setSent] = useState(false);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  if (sent) {
    const [day, hours] = slot.split(", ");
    return (
      <div className={s.sent} ref={done} tabIndex={-1} role="status">
        <h3>
          See you {day}, {name.trim()}.
        </h3>
        <p>
          Your order is ready from {hours}, at 8 Flint Hill. You pay {pounds(total)} at the counter.
        </p>
        <button type="button" className={s.plain} onClick={() => setSent(false)}>
          Change the order
        </button>
      </div>
    );
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim()) setSent(true);
  };
  return (
    <form className={s.pickup} onSubmit={submit}>
      <label>
        Your name
        <input
          required
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label>
        Phone
        <input
          required
          type="tel"
          autoComplete="tel"
          minLength={6}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </label>
      <label className={s.wide}>
        Pick it up
        <select value={slot} onChange={(e) => setSlot(e.target.value)}>
          {SLOTS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <button type="submit" className={s.main}>
        Order for {pounds(total)}
      </button>
      <p>Order by Thursday 18:00. You pay when you collect.</p>
    </form>
  );
}

export function Sheet() {
  const { lines, extras, people, grams, total } = useOrder();
  return (
    <div className={s.sheet} id="order">
      <h2>Your order</h2>
      <table>
        <thead className={s.hidden}>
          <tr>
            <th scope="col">Picture</th>
            <th scope="col">Item</th>
            <th scope="col">Raw weight, and for each person who eats it</th>
            <th scope="col">Price</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((l) => (
            <OrderLine key={l.row} line={l} />
          ))}
          {EXTRA_IDS.filter((id) => extras[id]).map((id) => (
            <tr key={id} className={s.extraLine}>
              <th scope="row" colSpan={3}>
                <span>
                  <b>{extras[id]}</b> {EXTRAS[id].name}
                </span>
              </th>
              <td>{pounds((extras[id] ?? 0) * EXTRAS[id].pence)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={2}>
              Total for {people}
            </th>
            <td>
              {weight(grams)}
              <small>{Math.round(grams / people)} g each</small>
            </td>
            <td aria-live="polite">{pounds(total)}</td>
          </tr>
        </tfoot>
      </table>
      <p className={s.note}>
        All weights are raw. Lamb cutlets, steaks and chicken are counted for adults only.
      </p>
      <Pickup />
    </div>
  );
}
