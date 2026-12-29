"use client";

import s from "./barber-price-board.module.css";
import { Flap } from "./flap";
import { BOARD, MODES, pounds } from "./prices";
import { useShop } from "./shop-context";

export function Board() {
  const { mode, setMode, chosen, toggle, price, minutes, notice } = useShop();
  const turn = MODES.findIndex((m) => m.id === mode);
  const names = chosen.map((x) => x.name).join(", ");

  return (
    <section className={s.board} id="board" aria-labelledby="board-title">
      <div className={s.head}>
        <h1 id="board-title">
          Hobley’s Barbers <span>Eleven prices, no surprises</span>
        </h1>
        <fieldset className={s.modes}>
          <legend className={s.hidden}>Show prices for</legend>
          {MODES.map((m) => (
            <label key={m.id}>
              <input
                type="radio"
                name="board-mode"
                checked={mode === m.id}
                onChange={() => setMode(m.id)}
              />
              <span className={s.mode}>{m.label}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <ul className={s.rows}>
        {BOARD[mode].map((x, i) => {
          const wait = i * 42;
          return (
            // The line on the wall stays, only its letters change.
            <li key={BOARD.cut[i].id}>
              <button
                type="button"
                className={s.row}
                aria-pressed={chosen.includes(x)}
                onClick={() => toggle(x.id)}
              >
                <span className={s.hidden}>
                  {x.name}, {x.minutes} minutes, {pounds(x.price)}. {x.note}.
                </span>
                <Flap text={x.name} note={x.note} turn={turn} delay={wait} />
                <Flap
                  className={s.figure}
                  text={String(x.minutes)}
                  unit="min"
                  turn={turn}
                  delay={wait + 70}
                />
                <Flap className={s.figure} text={pounds(x.price)} turn={turn} delay={wait + 140} />
              </button>
            </li>
          );
        })}
      </ul>

      <div className={s.total}>
        <p className={s.hidden} role="status">
          {notice && `${notice}. `}
          {chosen.length
            ? `Total ${pounds(price)}, ${minutes} minutes: ${names}.`
            : "Nothing picked yet."}
        </p>
        <div className={s.totalName}>
          <span className={s.word} aria-hidden="true">
            {chosen.length ? "Total" : "Tap to add"}
          </span>
          <span className={s.note} aria-hidden="true">
            {notice || names || "The last line does the sum"}
          </span>
          {chosen.length > 0 && (
            <a className={s.go} href="#book">
              <span className={s.wide}>Choose a time</span>
              <span className={s.narrow}>Book</span>
            </a>
          )}
        </div>
        <Flap className={s.figure} text={String(minutes)} unit="min" />
        <Flap className={s.figure} text={pounds(price)} delay={60} />
      </div>

      <div className={s.strip}>
        <p>22 Kiln Steps, Thornsea</p>
        <p className={s.wide}>
          <a href="#hours">Tuesday to Friday from 9:00, Saturday from 8:00</a>
        </p>
        <p>
          <a href="tel:+441632960731">01632 960731</a>
        </p>
      </div>
    </section>
  );
}
