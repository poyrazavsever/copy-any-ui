"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { count, DAYS, DELIVERY, EMAIL, HELP, pounds } from "./data";
import { useOrder } from "./order";
import s from "./print-shop.module.css";

export function Checkout() {
  const { order, q, set } = useOrder();
  const [sent, setSent] = useState("");
  const thanks = useRef<HTMLDivElement>(null);
  const bike = order.delivery > 0;

  useEffect(() => {
    if (sent) thanks.current?.focus();
  }, [sent]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(String(new FormData(e.currentTarget).get("name")).trim());
  };

  const lines = [
    [`${count(q.step.amount)} ${q.noun}, ${q.p.sides[order.side].toLowerCase()}`, q.base],
    [`${q.paper.name} gsm`, q.paperAdd],
    [q.finish.name, q.finishAdd],
    ...(q.help ? [[`Layout, ${HELP[order.help].hours} h`, q.help]] : []),
    [bike ? "Bike courier" : "Collect in the shop", q.courier],
  ] as [string, number][];

  return (
    <section className={s.order} id="order" aria-labelledby="order-title">
      <div className={s.orderGrid}>
        <div className={s.slip}>
          <h2 id="order-title">Your order</h2>
          <dl>
            {lines.map(([name, price]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{price ? pounds(price) : "£0"}</dd>
              </div>
            ))}
            <div className={s.total}>
              <dt>Total</dt>
              <dd>{pounds(q.total)}</dd>
            </div>
          </dl>
          <p>
            {order.help
              ? `Come in or send your text by noon on ${DAYS[order.day]}`
              : `File with us by noon on ${DAYS[order.day]}`}
            , {bike ? "at your door" : "ready"} {q.ready} {bike ? "by 6 pm" : "from 4 pm"}.{" "}
            <a href="#top">Change it</a>
          </p>
        </div>

        {sent ? (
          <div className={s.thanks} ref={thanks} tabIndex={-1} role="status">
            <h3>Thank you, {sent}.</h3>
            <p>
              Now send your {order.help ? "text and pictures" : "PDF"} to{" "}
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>. We look at it, tell you if anything is off,
              and only then start the press. You pay {pounds(q.total)} when you have it in your
              hands.
            </p>
            <button type="button" className={s.button} onClick={() => setSent("")}>
              Edit the order
            </button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <fieldset className={s.delivery}>
              <legend>Pick it up, or have it cycled over</legend>
              {DELIVERY.map((d, i) => (
                <label key={d.name}>
                  <input
                    type="radio"
                    name="delivery"
                    checked={order.delivery === i}
                    onChange={() => set({ delivery: i })}
                  />
                  <span>
                    <b>{d.name}</b>
                    <small>{d.note}</small>
                  </span>
                  <strong>{d.price ? pounds(d.price) : "Free"}</strong>
                </label>
              ))}
            </fieldset>
            <div className={s.inputs}>
              <label>
                Name
                <input name="name" autoComplete="name" required />
              </label>
              <label>
                Email
                <input name="email" type="email" autoComplete="email" required />
              </label>
              {bike && (
                <label className={s.wide}>
                  Address
                  <input name="address" autoComplete="street-address" required />
                </label>
              )}
            </div>
            <button type="submit" className={s.button}>
              Send the order
            </button>
            <p className={s.small}>Nothing to pay now.</p>
          </form>
        )}
      </div>
    </section>
  );
}
