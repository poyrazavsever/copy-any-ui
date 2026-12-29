"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { SliceIcon } from "./art";
import {
  bill,
  clock,
  FIRST_PIE,
  FULL_PRICE,
  NIGHT,
  PHONE,
  type Pie,
  pounds,
  SLICE,
  TOPPINGS,
  type ToppingId,
} from "./menu";
import s from "./night-pizza.module.css";
import { PieView } from "./pie";

const EMPTY: Pie = FIRST_PIE.map(() => null);

/** Every quarter of an hour, from opening to a quarter to two. */
const TIMES = Array.from({ length: (NIGHT.last - NIGHT.open) * 4 - 1 }, (_, i) =>
  clock(NIGHT.open + (i + 1) / 4),
);

type Done = { name: string; time: string; count: number; total: number };

const slicesText = (n: number) => `${n} ${n === 1 ? "slice" : "slices"}`;

export function Counter() {
  const [pie, setPie] = useState<Pie>(FIRST_PIE);
  const [slot, setSlot] = useState(1);
  const [done, setDone] = useState<Done | null>(null);
  const thanks = useRef<HTMLDivElement>(null);

  const count = pie.filter(Boolean).length;
  const { full, half, off, total } = bill(count);
  const current = TOPPINGS.find((t) => t.id === pie[slot]);
  const groups = TOPPINGS.map((t) => ({ ...t, n: pie.filter((p) => p === t.id).length })).filter(
    (g) => g.n,
  );

  const put = (id: ToppingId | null) => {
    const next = pie.map((p, i) => (i === slot ? id : p));
    setPie(next);
    setDone(null);
    // Filling a gap moves on to the next gap. Swapping stays where you are.
    if (id && !pie[slot]) {
      const gap = [1, 2, 3, 4, 5, 6, 7].map((k) => (slot + k) % 8).find((i) => !next[i]);
      if (gap !== undefined) setSlot(gap);
    }
  };

  useEffect(() => {
    if (done) thanks.current?.focus();
  }, [done]);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!count) return;
    const data = new FormData(e.currentTarget);
    setDone({
      name: String(data.get("name")).trim(),
      time: String(data.get("time")),
      count,
      total,
    });
  };

  return (
    <>
      <section className={s.hero} aria-labelledby="hero-title">
        <h1 id="hero-title">
          <span>Slices</span> <span>until</span> <span>two</span>
        </h1>

        <PieView pie={pie} slot={slot} onSlot={setSlot} />

        <div className={s.toppings}>
          <h2 className={s.pickTitle}>
            {current ? `Swap the ${current.name.toLowerCase()}` : "Fill the gap"}
          </h2>
          <ul>
            {TOPPINGS.map((t) => (
              <li key={t.id}>
                <button type="button" aria-pressed={pie[slot] === t.id} onClick={() => put(t.id)}>
                  <SliceIcon id={t.id} />
                  <span>
                    <b>{t.name}</b>
                    <small>{t.about}</small>
                  </span>
                </button>
              </li>
            ))}
            <li>
              <button type="button" aria-pressed={pie[slot] === null} onClick={() => put(null)}>
                <svg className={s.sliceIcon} viewBox="-176 -454 352 456" aria-hidden="true">
                  <path
                    d="M0 -20L-150 -386A412 412 0 0 1 150 -386Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="18"
                    strokeLinejoin="round"
                    strokeDasharray="44 34"
                  />
                </svg>
                <span>
                  <b>No slice</b>
                  <small>Leave this place empty</small>
                </span>
              </button>
            </li>
          </ul>
        </div>

        <div className={s.bill}>
          <p className={s.price}>{pounds(total)}</p>
          <p className={s.sum}>
            {count === 0
              ? `Every slice is ${pounds(SLICE)}, half price from the seventh.`
              : half
                ? `${full} slices at ${pounds(SLICE)}, ${half} at half price.`
                : `${slicesText(count)} at ${pounds(SLICE)}. Half price from the seventh.`}
          </p>
          <a className={s.button} href="#collect">
            Order to collect
          </a>
          <button
            type="button"
            className={s.textButton}
            onClick={() => {
              setPie(count ? EMPTY : FIRST_PIE);
              setSlot(count ? 0 : 1);
              setDone(null);
            }}
          >
            {count ? "Start from empty" : "Fill it for me"}
          </button>
        </div>
        <p className={s.hidden} aria-live="polite">
          Slice {slot + 1} is {current?.name ?? "empty"}. {slicesText(count)}, {pounds(total)}.
        </p>
      </section>

      <section className={s.collect} id="collect" aria-labelledby="collect-title">
        <div className={s.box} aria-hidden="true">
          <svg viewBox="-560 -560 1120 1120" aria-hidden="true">
            <rect x="-556" y="-556" width="1112" height="1112" rx="26" className={s.boxOut} />
            <rect x="-516" y="-516" width="1032" height="1032" rx="10" className={s.boxIn} />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const id = pie[i];
              return id ? (
                <use
                  key={i}
                  href={`#np-slice-${id}`}
                  transform={`rotate(${i * 45 + 22.5}) translate(0 -12)`}
                />
              ) : null;
            })}
          </svg>
        </div>

        {done ? (
          <div className={s.order} ref={thanks} tabIndex={-1} role="status">
            <h2 id="collect-title">See you at {done.time}</h2>
            <p className={s.lead}>
              Thanks, {done.name}. We box {slicesText(done.count)} and keep them warm for ten
              minutes. Pay {pounds(done.total)} at the counter, card or cash.
            </p>
            <p>
              Running late? Ring <a href={PHONE.href}>{PHONE.text}</a>.
            </p>
            <button type="button" className={s.button} onClick={() => setDone(null)}>
              Change the order
            </button>
          </div>
        ) : (
          <form className={s.order} onSubmit={send}>
            <h2 id="collect-title">
              {count === 8 ? "One pie to go" : count ? `${slicesText(count)} to go` : "Empty box"}
            </h2>
            {count ? (
              <table className={s.lines}>
                <caption className={s.hidden}>Your order</caption>
                <tbody>
                  {groups.map((g) => (
                    <tr key={g.id}>
                      <th scope="row">
                        {g.n} {g.name}
                      </th>
                      <td>{pounds(g.n * SLICE)}</td>
                    </tr>
                  ))}
                  {half ? (
                    <tr>
                      <th scope="row">Half price from the seventh</th>
                      <td>−{pounds(off)}</td>
                    </tr>
                  ) : null}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">To pay at the counter</th>
                    <td>{pounds(total)}</td>
                  </tr>
                </tfoot>
              </table>
            ) : (
              <p className={s.lead}>
                Put a slice on the board first. One is fine, and {FULL_PRICE + 1} or more is
                cheaper. <a href="#top">Back to the pie</a>
              </p>
            )}
            <div className={s.fields}>
              <label>
                Name
                <input name="name" required pattern=".*\S.*" autoComplete="given-name" />
              </label>
              <label>
                Phone
                <input
                  name="phone"
                  type="tel"
                  required
                  pattern="[0-9 +]{7,}"
                  title="Digits, spaces and + only"
                  autoComplete="tel"
                />
              </label>
              <label>
                Tonight at
                <select name="time" defaultValue="21:00">
                  {TIMES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
            </div>
            <button type="submit" className={s.button} disabled={!count}>
              Send the order
            </button>
          </form>
        )}
      </section>
    </>
  );
}
