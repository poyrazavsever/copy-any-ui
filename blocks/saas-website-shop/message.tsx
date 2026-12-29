"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { money, tradeOf } from "./data";
import s from "./saas-website-shop.module.css";
import { useShop } from "./store";

/** Every trade on this page is open at these times. */
const TIMES = ["Friday at 10:00", "Friday at 14:00", "Saturday at 9:30"];
const MOST = 9;

export function Message() {
  const { trade } = useShop();
  return (
    <section className={s.message} id="message" aria-labelledby="message-title">
      <div className={s.messageHead}>
        <h2 id="message-title">Orders arrive as a message</h2>
        <p>
          Your customer picks from the list, you get a text or an email. No tablet on the counter,
          no commission. They pay you in the shop.
        </p>
      </div>
      <Order key={trade} />
    </section>
  );
}

function Order() {
  const { name, trade, lines } = useShop();
  const t = tradeOf(trade);
  const [count, setCount] = useState<Record<number, number>>(t.order);
  const [time, setTime] = useState(TIMES[0]);
  const [sent, setSent] = useState(false);

  const picked = lines.filter((x) => count[x.id]);
  const total = picked.reduce((sum, x) => sum + x.pence * count[x.id], 0);
  /** The shop's own words only fit the order the demo opens with. */
  const asOpened = lines.every(
    (x) =>
      (count[x.id] ?? 0) === (t.order[x.id] ?? 0) &&
      (!t.order[x.id] || t.lines.some((y) => y.id === x.id && y.name === x.name)),
  );

  function change(id: number, by: number) {
    setSent(false);
    setCount((c) => ({ ...c, [id]: Math.max(0, Math.min(MOST, (c[id] ?? 0) + by)) }));
  }

  return (
    <form
      className={s.order}
      onSubmit={(e) => {
        e.preventDefault();
        if (picked.length) setSent(true);
      }}
    >
      <div>
        <ul className={s.orderList}>
          {lines.map((x) => (
            <li key={x.id}>
              <span>
                {x.name}
                <small>{money(x.pence)}</small>
              </span>
              <button
                type="button"
                aria-label={`One less: ${x.name}`}
                disabled={!count[x.id]}
                onClick={() => change(x.id, -1)}
              >
                <Minus size={18} aria-hidden="true" />
              </button>
              <output aria-label={`Number of ${x.name}`}>{count[x.id] ?? 0}</output>
              <button
                type="button"
                aria-label={`One more: ${x.name}`}
                disabled={count[x.id] === MOST}
                onClick={() => change(x.id, 1)}
              >
                <Plus size={18} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <fieldset className={s.times}>
          <legend>When</legend>
          {TIMES.map((x) => (
            <label key={x}>
              <input
                type="radio"
                name="tw-time"
                checked={time === x}
                onChange={() => {
                  setTime(x);
                  setSent(false);
                }}
              />
              <span>{x}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className={s.chat}>
        <div className={s.bubble}>
          {picked.length ? (
            <>
              <p>Hello {name}, I would like:</p>
              <ul>
                {picked.map((x) => (
                  <li key={x.id}>
                    <span>
                      {count[x.id]} × {x.name}
                    </span>
                    <b>{money(x.pence * count[x.id])}</b>
                  </li>
                ))}
                <li>
                  <span>Total</span>
                  <b>{money(total)}</b>
                </li>
              </ul>
              <p>I can be there {time}. Signe</p>
            </>
          ) : (
            <p>Pick something from the list and the message writes itself.</p>
          )}
        </div>
        <div aria-live="polite">
          {sent && (
            <p className={s.reply}>{asOpened ? t.reply : `Thank you, noted. See you ${time}.`}</p>
          )}
        </div>
        {sent ? (
          <button type="button" className={s.ink} onClick={() => setSent(false)}>
            Send another
          </button>
        ) : (
          <button type="submit" className={s.ink} disabled={!picked.length}>
            Send as the customer
          </button>
        )}
      </div>
    </form>
  );
}
