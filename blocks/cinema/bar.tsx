"use client";

import { Minus, Plus } from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
import { goTo, useBooth } from "./booth";
import s from "./cinema.module.css";
import {
  barItems,
  clock,
  days,
  endOf,
  type FareId,
  fareOf,
  fares,
  filmById,
  pounds,
  showings,
} from "./data";
import { Glass } from "./glasses";
import { Round } from "./round";

export function Bar() {
  const { bar, addBar } = useBooth();
  return (
    <section className={s.bar} id="bar" tabIndex={-1} aria-labelledby="bar-title">
      <div className={s.barHead}>
        <h2 id="bar-title">Carry it in with you</h2>
        <p>
          The bar opens an hour before the lamp. Order now and it waits on the counter with your
          name on it. Nothing here crunches louder than the film.
        </p>
      </div>
      <ul className={s.shelf}>
        {barItems.map((b) => {
          const n = bar[b.id] ?? 0;
          return (
            <li key={b.id} data-some={n > 0 || undefined}>
              <button
                type="button"
                className={s.glass}
                aria-label={`Add ${b.name}, ${pounds(b.price)}`}
                onClick={() => addBar(b.id, 1)}
              >
                <Glass id={b.id} />
              </button>
              <h3>{b.name}</h3>
              <div className={s.count}>
                <span>{pounds(b.price)}</span>
                <button
                  type="button"
                  aria-label={`One ${b.name} less`}
                  disabled={!n}
                  onClick={() => addBar(b.id, -1)}
                >
                  <Minus aria-hidden="true" />
                </button>
                <output aria-label={`${b.name} ordered`}>{n}</output>
                <button
                  type="button"
                  aria-label={`One ${b.name} more`}
                  disabled={n >= 9}
                  onClick={() => addBar(b.id, 1)}
                >
                  <Plus aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <Ticket />
    </section>
  );
}

function Ticket() {
  const { showing, seats, bar, held, setHeld } = useBooth();
  const [name, setName] = useState("");
  const done = useRef<HTMLDivElement>(null);
  const now = showings.find((x) => x.id === showing) ?? showings[0];
  const film = filmById(now.film);
  const chosen = Object.keys(seats).sort();
  const lines = [
    ...fares
      .map((f) => ({
        name: f.name,
        n: chosen.filter((c) => (seats[c] as FareId) === f.id).length,
        price: fareOf(f.id).price,
      }))
      .filter((l) => l.n),
    ...barItems
      .map((b) => ({ name: b.name, n: bar[b.id] ?? 0, price: b.price as number }))
      .filter((l) => l.n),
  ];
  const total = lines.reduce((n, l) => n + l.n * l.price, 0);

  const hold = (e: FormEvent) => {
    e.preventDefault();
    if (!chosen.length || !name.trim()) return;
    setHeld(true);
    requestAnimationFrame(() => done.current?.focus({ preventScroll: true }));
  };

  return (
    <div className={`${s.ticket} ${held ? s.torn : ""}`}>
      <div className={s.ticketMain}>
        <Round film={now.film} className={s.ticketRound} />
        <div>
          <p className={s.ticketDay}>
            {days[now.day].name} {days[now.day].date}
          </p>
          <h3>{film.title}</h3>
          <dl>
            <div>
              <dt>Lamp on</dt>
              <dd>{clock(now.start)}</dd>
            </div>
            <div>
              <dt>Lights up</dt>
              <dd>{clock(endOf(now))}</dd>
            </div>
            <div>
              <dt>{chosen.length === 1 ? "Seat" : "Seats"}</dt>
              <dd>
                {chosen.length ? (
                  chosen.join(" ")
                ) : (
                  <button type="button" className={s.textButton} onClick={() => goTo("seats")}>
                    Pick yours
                  </button>
                )}
              </dd>
            </div>
          </dl>
        </div>
      </div>
      <div className={s.stub}>
        {held ? (
          <div ref={done} tabIndex={-1} role="status" className={s.done}>
            <b>Held for {name.trim()}</b>
            <p>
              {pounds(total)} to pay at the door. Please be here by {clock(now.start - 20)}, twenty
              minutes before the lamp.
            </p>
            <button type="button" className={s.textButton} onClick={() => setHeld(false)}>
              Change something
            </button>
          </div>
        ) : (
          <form onSubmit={hold}>
            <ul>
              {lines.length === 0 && <li>Nothing on the ticket yet</li>}
              {lines.map((l) => (
                <li key={l.name}>
                  <span>
                    {l.n} x {l.name}
                  </span>
                  <span>{pounds(l.n * l.price)}</span>
                </li>
              ))}
              <li className={s.total}>
                <span>Total</span>
                <span>{pounds(total)}</span>
              </li>
            </ul>
            <label>
              <span>Name for the door</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
              />
            </label>
            <button type="submit" className={s.dark} disabled={!chosen.length}>
              {chosen.length ? "Hold my seats" : "Pick a seat first"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
