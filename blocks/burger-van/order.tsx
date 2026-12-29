"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { useBasket } from "./basket";
import s from "./burger-van.module.css";
import { MENU, money, NEXT_NUMBER, SLOTS } from "./data";

type Placed = { number: number; name: string; time: string; pence: number; lines: Line[] };
type Line = { id: string; name: string; n: number; pence: number };

export function Order() {
  const { count, pence, things, empty } = useBasket();
  const [time, setTime] = useState("5:30pm");
  const [name, setName] = useState("");
  const [next, setNext] = useState(NEXT_NUMBER);
  const [placed, setPlaced] = useState<Placed | null>(null);
  const thanks = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (placed) thanks.current?.focus();
  }, [placed]);

  const lines: Line[] = MENU.filter((m) => count[m.id]).map((m) => ({
    id: m.id,
    name: m.name,
    n: count[m.id] ?? 0,
    pence: m.pence * (count[m.id] ?? 0),
  }));

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!things) return;
    setPlaced({ number: next, name: name.trim(), time, pence, lines });
    setNext(next + 1);
    empty();
  };

  const number = placed?.number ?? next;
  const shown = placed ?? { lines, pence };
  const queue = [4, 3, 2, 1].map((back) => number - back);

  const receipt = (
    <div className={s.receipt}>
      <ul>
        {shown.lines.map((l) => (
          <li key={l.id}>
            <span>
              {l.n} × {l.name}
            </span>
            <span>{money(l.pence)}</span>
          </li>
        ))}
      </ul>
      <p>
        <span>Pay at the hatch</span>
        <b>{money(shown.pence)}</b>
      </p>
    </div>
  );

  return (
    <section className={s.order} id="order" aria-labelledby="order-title">
      <div className={s.orderSide}>
        {placed ? (
          <div className={s.done}>
            <h2 id="order-title" ref={thanks} tabIndex={-1}>
              You are number {placed.number}, {placed.name}
            </h2>
            <p>
              Come to the hatch at {placed.time}, by the river, and listen for your number. No need
              to stand in the line.
            </p>
            {receipt}
            <button type="button" className={s.plain} onClick={() => setPlaced(null)}>
              Order something else
            </button>
          </div>
        ) : (
          <form onSubmit={send}>
            <h2 id="order-title">Take a number, skip the line</h2>
            {things ? (
              receipt
            ) : (
              <p className={s.nothing}>
                Nothing picked yet. <a href="#menu">Choose from the van</a> and it lands here.
              </p>
            )}
            <fieldset className={s.slots}>
              <legend>Collect today, by the river</legend>
              <div>
                {SLOTS.map((t) => (
                  <label key={t.time}>
                    <input
                      type="radio"
                      name="time"
                      value={t.time}
                      checked={time === t.time}
                      disabled={t.full}
                      onChange={() => setTime(t.time)}
                    />
                    <span>
                      {t.time}
                      {t.full && <small>Full</small>}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className={s.sendRow}>
              <label className={s.field}>
                <span>First name</span>
                <input
                  type="text"
                  autoComplete="given-name"
                  required
                  maxLength={20}
                  pattern=".*\S.*"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <button type="submit" className={s.solid} disabled={!things}>
                {things ? `Order for ${money(pence)}` : "Pick something first"}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className={s.ticket}>
        <p className={s.ticketTop}>{placed ? "Your number" : "Next free number"}</p>
        <p className={s.number} key={number}>
          {number}
        </p>
        <div className={s.line}>
          <p>In the line now</p>
          <ol>
            {queue.map((q, k) => (
              <li key={q} className={k < 2 ? s.cooking : undefined}>
                {q}
                <small>{k < 2 ? "Cooking" : "Waiting"}</small>
              </li>
            ))}
            <li className={s.you}>
              {number}
              <small>{placed ? "You" : "Free"}</small>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
