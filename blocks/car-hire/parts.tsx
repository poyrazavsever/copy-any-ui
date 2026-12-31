"use client";

import { type FormEvent, useState } from "react";
import s from "./car-hire.module.css";
import { CarView } from "./car-view";
import { cars, type Extras, extraPrice, places, seasonOf, weekday } from "./fleet";
import { useHire } from "./hire";

const extras: { id: keyof Extras; name: string; text: string; price: string }[] = [
  {
    id: "second",
    name: "Second driver",
    text: "Share the wheel. They need their own licence with them.",
    price: `£${extraPrice.second} a day, £${extraPrice.secondMax} at most`,
  },
  {
    id: "low",
    name: "Lower excess",
    text: "If something happens you pay the first £100 instead of the first £500.",
    price: `£${extraPrice.low} a day`,
  },
  {
    id: "seat",
    name: "Child seat",
    text: "Tell us the height of the child and it is fitted when you arrive.",
    price: `£${extraPrice.seat} once`,
  },
];

const money = (n: number) => n.toFixed(2);
const date = (d: string) =>
  `${weekday(d)} ${Number(d.slice(8))}.${Number(d.slice(5, 7))}.${d.slice(0, 4)}`;

export function Receipt() {
  const hire = useHire();
  const [sent, setSent] = useState(false);
  const send = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };
  return (
    <section className={s.receiptPart} id="receipt" aria-labelledby="receipt-title">
      <div>
        <h2 id="receipt-title">The price on the last line is the price</h2>
        <ul className={s.extras}>
          {extras.map((x) => (
            <li key={x.id}>
              <button
                type="button"
                role="switch"
                aria-checked={hire.extras[x.id]}
                aria-label={`${x.name}, ${x.price}`}
                onClick={() => hire.toggle(x.id)}
              >
                <i />
              </button>
              <div>
                <h3>{x.name}</h3>
                <p>{x.text}</p>
              </div>
              <b>{x.price}</b>
            </li>
          ))}
        </ul>
      </div>
      <div className={s.paper}>
        <p className={s.paperHead}>
          <b>Tarrow Car Hire</b>
          {date(hire.from)}, 9.00
          <br />
          {date(hire.to)}, 9.00
          <br />
          {places.find((p) => p.id === hire.place)?.name}
        </p>
        <table aria-live="polite">
          <tbody>
            {hire.rows.map((r) => (
              <tr key={r.label}>
                <th scope="row">
                  {r.label}
                  <span>{r.detail}</span>
                </th>
                <td>{money(r.sum)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">
                Total
                <span>VAT of £{money(hire.total / 6)} is in it</span>
              </th>
              <td>£{money(hire.total)}</td>
            </tr>
          </tfoot>
        </table>
        {sent ? (
          <p className={s.sent} role="status">
            <b>The {hire.car.name.toLowerCase()} is held for you.</b> Pay at the desk on{" "}
            {weekday(hire.from)}.{" "}
            <button type="button" onClick={() => setSent(false)}>
              Change something
            </button>
          </p>
        ) : (
          <form onSubmit={send}>
            <label htmlFor="ch-mail">Email, for the confirmation</label>
            <input
              id="ch-mail"
              type="email"
              required
              autoComplete="email"
              placeholder="you@home.example"
            />
            <button type="submit">Hold this car</button>
          </form>
        )}
      </div>
    </section>
  );
}

export function Seasons() {
  const hire = useHire();
  const now = seasonOf(Number(hire.from.slice(5, 7)) - 1);
  return (
    <section className={s.seasons} id="prices" aria-labelledby="seasons-title">
      <h2 id="seasons-title">Five cars, three seasons</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Pounds a day</th>
            <th scope="col" data-now={now === "low" || undefined}>
              Winter<span>Nov to Mar</span>
            </th>
            <th scope="col" data-now={now === "mid" || undefined}>
              Between<span>Apr to Jun, Sep, Oct</span>
            </th>
            <th scope="col" data-now={now === "high" || undefined}>
              Summer<span>Jul and Aug</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {cars.map((c) => (
            <tr key={c.id} data-on={c.id === hire.car.id || undefined}>
              <th scope="row">
                <button
                  type="button"
                  aria-pressed={c.id === hire.car.id}
                  onClick={() => hire.setCar(c.id)}
                >
                  <CarView car={c} id="table" />
                  <span>
                    {c.name}
                    <small>{c.seats}</small>
                  </span>
                </button>
              </th>
              <td data-now={now === "low" || undefined}>{c.rate.low}</td>
              <td data-now={now === "mid" || undefined}>{c.rate.mid}</td>
              <td data-now={now === "high" || undefined}>{c.rate.high}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Insurance is £{extraPrice.insurance} a day on top and always on the receipt. Press a car to
        put it in your booking.
      </p>
    </section>
  );
}

const about = {
  station: {
    how: "Out of the front doors and left. Our yard is the orange gate, two minutes on foot.",
    where: "3 Falconer Loan, Inverness",
    open: "Every day, 8.00 to 18.00",
  },
  airport: {
    how: "We wait in arrivals with your name on a board. The cars are in the first row outside.",
    where: "Car park B, row 1",
    open: "Every day, 7.00 to 21.00",
  },
};

export function Places() {
  const hire = useHire();
  return (
    <section className={s.places} id="places" aria-labelledby="places-title">
      <h2 id="places-title">Two places to start</h2>
      {places.map((p) => {
        const on = hire.place === p.id;
        return (
          <article key={p.id} data-on={on || undefined}>
            <h3>{p.name}</h3>
            <p>{about[p.id].how}</p>
            <p>
              {about[p.id].where}
              <br />
              {about[p.id].open}
              <br />
              {p.fee ? `£${p.fee} once, for the parking` : "No extra charge"}
            </p>
            <button type="button" aria-pressed={on} onClick={() => hire.setPlace(p.id)}>
              {on ? "You start here" : "Start here"}
            </button>
          </article>
        );
      })}
    </section>
  );
}
