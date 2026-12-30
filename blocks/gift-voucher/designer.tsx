"use client";

import { Minus, Plus } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { Art } from "./art";
import { useFilm } from "./film";
import s from "./gift-voucher.module.css";
import {
  AMOUNT,
  DESIGNS,
  goodFor,
  MESSAGE_MAX,
  money,
  type Order,
  priceOf,
  SERVICES,
  SHOP,
  sayDay,
} from "./shop";
import { Voucher } from "./voucher";

const START: Order = {
  service: "cut",
  amount: AMOUNT.start,
  design: "sun",
  to: "Leandro",
  from: "Sunniva",
  message: "You said you would grow it out. We have all seen it now.",
  date: "2027-03-06",
};

export function Designer() {
  const [order, setOrder] = useState(START);
  const [way, setWay] = useState<"email" | "print">("email");
  const [email, setEmail] = useState("leo@post.example");
  const [today, setToday] = useState<string>();
  const [sealed, setSealed] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const send = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const play = useFilm(scene);

  // the demo date never lies in the past
  useEffect(() => {
    const iso = (d: Date) =>
      [d.getFullYear(), d.getMonth() + 1, d.getDate()]
        .map((n) => `${n}`.padStart(2, "0"))
        .join("-");
    const now = new Date();
    setToday(iso(now));
    if (iso(now) > START.date) {
      now.setDate(now.getDate() + 14);
      const later = iso(now);
      setOrder((o) => ({ ...o, date: later }));
    }
  }, []);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (sealed ? done.current : send.current)?.focus({ preventScroll: true });
  }, [sealed]);

  const seal = (on: boolean, focus = false) => {
    if (on === sealed) return;
    moveFocus.current = focus;
    setSealed(on);
    play(on);
    if (focus)
      scene.current?.scrollIntoView({
        block: "nearest",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
  };

  const change = (part: Partial<Order>) => {
    setOrder((o) => ({ ...o, ...part }));
    seal(false);
  };

  const step = (by: number) =>
    change({
      service: "amount",
      amount: Math.min(AMOUNT.max, Math.max(AMOUNT.min, order.amount + by)),
    });

  // Connect your checkout here: `order`, `way` and `email` hold everything it needs.
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (way === "print") window.print();
    else seal(true, true);
  };

  const price = money(priceOf(order));
  const left = MESSAGE_MAX - order.message.length;

  return (
    <form className={s.form} onSubmit={submit}>
      <div className={s.what}>
        <h2 id="voucher-title" className={s.title}>
          Good for
        </h2>
        <fieldset className={s.services}>
          <legend className={s.hidden}>What the voucher is good for</legend>
          {SERVICES.map((x) => (
            <label key={x.id} className={s.service}>
              <input
                type="radio"
                name="voucher-service"
                checked={order.service === x.id}
                onChange={() => change({ service: x.id })}
              />
              <span>{x.label}</span>
              <span className={s.price}>{money(x.price)}</span>
            </label>
          ))}
          <div className={s.amount}>
            <label className={s.service}>
              <input
                type="radio"
                name="voucher-service"
                checked={order.service === "amount"}
                onChange={() => change({ service: "amount" })}
              />
              <span>any amount</span>
            </label>
            <span className={s.stepper}>
              <button
                type="button"
                aria-label={`${money(AMOUNT.step)} less`}
                disabled={order.amount <= AMOUNT.min}
                onClick={() => step(-AMOUNT.step)}
              >
                <Minus aria-hidden="true" />
              </button>
              <output aria-label="Amount">{money(order.amount)}</output>
              <button
                type="button"
                aria-label={`${money(AMOUNT.step)} more`}
                disabled={order.amount >= AMOUNT.max}
                onClick={() => step(AMOUNT.step)}
              >
                <Plus aria-hidden="true" />
              </button>
            </span>
          </div>
        </fieldset>
        <fieldset className={s.designs}>
          <legend className={s.hidden}>Design</legend>
          {DESIGNS.map((d) => (
            <label key={d.id} className={s.design} data-design={d.id}>
              <input
                type="radio"
                name="voucher-design"
                aria-label={d.name}
                checked={order.design === d.id}
                onChange={() => change({ design: d.id })}
              />
              <span className={s.mini}>
                <Art design={d.id} />
              </span>
            </label>
          ))}
        </fieldset>
      </div>

      <Voucher order={order} sealed={sealed} scene={scene} />

      {sealed ? (
        <div className={s.who} data-done="">
          <h3 className={s.sealed} ref={done} tabIndex={-1}>
            Sealed for {order.to.trim()}
          </h3>
          <p>
            Good for {goodFor(order)}, {price}. It goes to <b>{email}</b> on {sayDay(order.date)}.
          </p>
          <button type="button" className={s.quiet} onClick={() => seal(false, true)}>
            Take it out again
          </button>
        </div>
      ) : (
        <div className={s.who}>
          <label className={s.to}>
            <span>For</span>
            <input
              value={order.to}
              maxLength={16}
              required
              autoComplete="off"
              onChange={(e) => change({ to: e.target.value })}
            />
          </label>
          <label className={s.field}>
            <span>From</span>
            <input
              value={order.from}
              maxLength={16}
              autoComplete="off"
              onChange={(e) => change({ from: e.target.value })}
            />
          </label>
          <label className={s.field}>
            <span className={s.count}>
              Two lines from you
              <span>{left} left</span>
            </span>
            <textarea
              rows={2}
              value={order.message}
              maxLength={MESSAGE_MAX}
              onChange={(e) => change({ message: e.target.value.replace(/\s*\n\s*/g, " ") })}
            />
          </label>
          <fieldset className={s.ways}>
            <legend className={s.hidden}>How it gets there</legend>
            {(["email", "print"] as const).map((w) => (
              <label key={w}>
                <input
                  type="radio"
                  name="voucher-way"
                  checked={way === w}
                  onChange={() => setWay(w)}
                />
                <span>{w === "email" ? "Email it" : "Print it"}</span>
              </label>
            ))}
          </fieldset>
          <div className={s.pair}>
            <label className={s.field}>
              <span>On</span>
              <input
                type="date"
                required
                value={order.date}
                min={today}
                onChange={(e) => change({ date: e.target.value })}
              />
            </label>
            {way === "email" ? (
              <label className={s.field}>
                <span>To</span>
                <input
                  type="email"
                  required
                  value={email}
                  autoComplete="off"
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
            ) : (
              <p className={s.tip}>One A6 page. Fold it where the colours change.</p>
            )}
          </div>
          <button type="submit" className={s.send} ref={send}>
            {way === "email" ? "Send" : "Print"} for {price}
          </button>
        </div>
      )}

      <ul className={s.rules}>
        <li>Bring the paper or read out the code when you pay.</li>
        <li>Spend less than the amount and the rest stays on the code.</li>
        <li>
          {SHOP.name} sets the end date: {SHOP.validMonths} months from the day you pick.
        </li>
      </ul>
    </form>
  );
}
