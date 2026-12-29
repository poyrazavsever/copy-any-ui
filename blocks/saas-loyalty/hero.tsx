"use client";

import { useRef, useState } from "react";
import { Ink } from "./ink";
import s from "./saas-loyalty.module.css";
import { CODES, COFFEE, pounds } from "./sums";

const NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9];
/** The moment the rubber touches the card. The ink in the CSS waits just as long. */
const LAND = 150;

export function Hero() {
  const [count, setCount] = useState(7);
  const [fresh, setFresh] = useState(0);
  const card = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const stamper = useRef<HTMLDivElement>(null);

  const thump = (n: number) => {
    const board = card.current;
    const tool = stamper.current;
    const body = phone.current;
    const slot = board?.querySelector<HTMLElement>(`[data-slot="${n}"]`);
    if (!board || !tool || !body || !slot) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const x = slot.offsetLeft + slot.offsetWidth / 2;
    const y = slot.offsetTop + slot.offsetHeight / 2;
    const at = (lift: number, size: number) =>
      `translate(${x}px, ${y + lift}px) translate(-50%, -50%) scale(${size})`;
    for (const a of tool.getAnimations()) a.cancel();
    tool.animate(
      [
        { transform: at(-60, 1.9), opacity: 0, easing: "cubic-bezier(.6,0,.9,.5)" },
        { transform: at(-34, 1.6), opacity: 1, offset: 0.12, easing: "cubic-bezier(.6,0,1,.7)" },
        { transform: at(0, 0.97), opacity: 1, offset: 0.29 },
        { transform: at(0, 1), opacity: 1, offset: 0.44, easing: "cubic-bezier(.3,0,.3,1)" },
        { transform: at(-46, 1.5), opacity: 0 },
      ],
      { duration: LAND / 0.29 },
    );

    // The card gives way under the stamp, on the side where it was hit, and nods back.
    const sideways = (x / board.offsetWidth - 0.5) * 2;
    const down = (y / board.offsetHeight - 0.5) * 2;
    const nod = (k: number) =>
      `translateY(${9 * k}px) rotateX(${(-3 - 3.5 * down) * k}deg) rotateY(${5 * sideways * k}deg) scale(${1 - 0.012 * k})`;
    const from = getComputedStyle(body).transform;
    for (const a of body.getAnimations()) a.cancel();
    body.animate(
      [
        { transform: from === "none" ? nod(0) : from, easing: "ease-out" },
        { transform: nod(0), offset: 0.17, easing: "cubic-bezier(.1,.7,.3,1)" },
        { transform: nod(1), offset: 0.27, easing: "cubic-bezier(.4,0,.4,1)" },
        { transform: nod(-0.42), offset: 0.5, easing: "cubic-bezier(.4,0,.4,1)" },
        { transform: nod(0.16), offset: 0.73, easing: "cubic-bezier(.4,0,.4,1)" },
        { transform: nod(0) },
      ],
      { duration: LAND / 0.17 },
    );
  };

  const press = () => {
    if (count === 10) {
      setCount(0);
      setFresh(0);
      return;
    }
    setCount(count + 1);
    setFresh(count + 1);
    thump(count + 1);
  };

  const full = count === 10;
  const paid = pounds(Math.min(count, 9) * COFFEE.price);

  return (
    <section className={s.hero}>
      <h1>
        <span>The tenth one</span> <span>is on us</span>
      </h1>

      <div className={s.stage}>
        <div className={s.phone} ref={phone}>
          <div className={s.screen}>
            <p className={s.shop}>
              Low Tide Coffee
              <small>Nine paid, the tenth free</small>
            </p>
            <div className={s.card} ref={card}>
              <ol className={s.slots} aria-label={`Stamp card, ${count} of 10 stamped`}>
                {NINE.map((n) => (
                  <li key={n} data-slot={n}>
                    <span>{n}</span>
                    {n <= count && <Ink n={n} trade="coffee" fresh={n === fresh} />}
                  </li>
                ))}
              </ol>
              <div className={s.tenth} data-slot={10} data-full={full || undefined}>
                {full ? (
                  <>
                    <i className={s.flood} />
                    <p>
                      On us
                      <small>You pay {pounds(0)}</small>
                    </p>
                    <svg className={s.mug} viewBox="0 0 120 100" aria-hidden="true">
                      <path
                        d="M82 32h10a16 16 0 0 1 0 32H80"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="9"
                      />
                      <path d="M14 18h70v42a24 24 0 0 1-24 24H38a24 24 0 0 1-24-24z" />
                      <path d="M4 91h92v7H4z" />
                    </svg>
                  </>
                ) : (
                  <p>
                    10<small>This one is free</small>
                  </p>
                )}
              </div>
              <div className={s.stamper} ref={stamper} aria-hidden="true">
                <i />
              </div>
              <button
                type="button"
                className={s.touch}
                tabIndex={-1}
                aria-label={full ? "Start a new card" : `Stamp coffee ${count + 1}`}
                onClick={press}
              />
            </div>
            <p className={s.now}>
              Code for the till <b>{CODES[count % CODES.length]}</b>
            </p>
          </div>
        </div>
      </div>

      <div className={s.pitch}>
        <p>
          A stamp card that lives on your customer’s phone. For cafes, barbers and anyone with
          regulars. No app to install.
        </p>
        <a href="#start">Make your card</a>
      </div>

      <div className={s.press}>
        <button type="button" onClick={press}>
          {full ? "Start a new card" : "Stamp it"}
        </button>
        <p role="status">
          <b>{full ? "Ten coffees" : `${count} of 10`}</b> {paid} paid
        </p>
      </div>
    </section>
  );
}
