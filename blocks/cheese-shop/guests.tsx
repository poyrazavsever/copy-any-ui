"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import s from "./cheese-shop.module.css";
import {
  addUp,
  boardFor,
  cheeseOf,
  pounds,
  priceOf,
  type Serving,
  servings,
  strengths,
  weight,
} from "./cheeses";
import { useShop } from "./shop";
import { Wedge } from "./solid";

const words = [
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
];

/** Tell us how many, and the board builds itself in the order you should taste it. */
export function Guests() {
  const { replace } = useShop();
  const [guests, setGuests] = useState(6);
  const [serving, setServing] = useState<Serving>("after");
  const [veg, setVeg] = useState(false);
  const [noBlue, setNoBlue] = useState(false);
  const [taken, setTaken] = useState("");
  const board = boardFor(guests, serving, veg, noBlue);
  const sum = addUp(board);
  // Every piece weighs the same here, so they are all drawn as cut from one middling wheel.
  const slice = Math.max(12, (board[0].grams / 2600) * 360);
  const now = [guests, serving, veg, noBlue].join();

  return (
    <section className={s.guests} id="guests" aria-labelledby="cs-guests">
      <div className={s.ask}>
        <h2 id="cs-guests">A board for {words[guests - 2]}</h2>
        <fieldset className={s.count} aria-label="Guests">
          <button
            type="button"
            aria-label="One guest fewer"
            disabled={guests === 2}
            onClick={() => setGuests(guests - 1)}
          >
            <Minus aria-hidden="true" />
          </button>
          <output>{guests}</output>
          <button
            type="button"
            aria-label="One guest more"
            disabled={guests === 12}
            onClick={() => setGuests(guests + 1)}
          >
            <Plus aria-hidden="true" />
          </button>
        </fieldset>
        <fieldset className={s.when}>
          <legend className={s.hidden}>When do you serve it?</legend>
          {servings.map((x) => (
            <label key={x.id}>
              <input
                type="radio"
                name="cs-serving"
                checked={serving === x.id}
                onChange={() => setServing(x.id)}
              />
              <span>{x.name}</span>
            </label>
          ))}
        </fieldset>
        <div className={s.checks}>
          <label>
            <input type="checkbox" checked={veg} onChange={(e) => setVeg(e.target.checked)} />
            Vegetarian rennet only
          </label>
          <label>
            <input type="checkbox" checked={noBlue} onChange={(e) => setNoBlue(e.target.checked)} />
            No blue
          </label>
        </div>
      </div>

      <div className={s.built}>
        <ol className={s.order} data-count={board.length}>
          {board.map((p, i) => {
            const c = cheeseOf(p.cheese);
            return (
              <li key={p.key}>
                <span className={s.stand}>
                  <Wedge look={c.look} angle={slice} />
                </span>
                <span className={s.which}>
                  <b>
                    {i + 1}. {c.name}
                  </b>
                  <span>
                    {strengths[c.strength - 1]}, {c.milk.toLowerCase()}
                  </span>
                </span>
                <span className={s.much}>
                  {weight(p.grams)}
                  <span>{pounds(priceOf(c, p.grams))}</span>
                </span>
              </li>
            );
          })}
        </ol>
        <div className={s.take}>
          <p>
            Taste them in this order, mild to loud, or the last one drowns the rest. About{" "}
            {Math.round(sum.grams / guests)} g each.
          </p>
          <p className={s.total}>
            {pounds(sum.pence)} <span>for {weight(sum.grams)}</span>
          </p>
          {taken === now ? (
            <a className={s.button} href="#collect">
              Done. Choose a day
            </a>
          ) : (
            <button
              type="button"
              className={s.button}
              onClick={() => {
                replace(board);
                setTaken(now);
              }}
            >
              Make this my board
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
