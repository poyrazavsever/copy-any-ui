"use client";

import { type CSSProperties, useState } from "react";
import { BREAK_EVEN, PER_DOCUMENT, PER_MONTH, pounds } from "./data";
import s from "./saas-signature.module.css";

const MOST = 40;
const money = (pence: number) => `£${(pence / 100).toFixed(2)}`;

export function Price() {
  const [count, setCount] = useState(8);
  const single = count * PER_DOCUMENT;
  const cheaper = single < PER_MONTH ? "single" : "month";
  const apart = Math.abs(single - PER_MONTH);
  const share = (pence: number) => ({ "--share": pence / (MOST * PER_DOCUMENT) }) as CSSProperties;

  return (
    <section className={s.price} id="price" aria-labelledby="price-title">
      <h2 id="price-title">By the page or by the month</h2>
      <div className={s.count}>
        <label htmlFor="price-count">
          Documents you send in a month <output htmlFor="price-count">{count}</output>
        </label>
        <input
          id="price-count"
          type="range"
          min={1}
          max={MOST}
          value={count}
          style={{ "--at": (count - 1) / (MOST - 1) } as CSSProperties}
          onChange={(e) => setCount(Number(e.target.value))}
        />
      </div>
      <dl className={s.compare}>
        <div data-best={cheaper === "single" || undefined}>
          <dt>
            Per document <span>{money(PER_DOCUMENT)} each, no contract</span>
          </dt>
          <dd>{money(single)}</dd>
          <dd className={s.bar} style={share(single)} aria-hidden="true" />
        </div>
        <div data-best={cheaper === "month" || undefined}>
          <dt>
            Per month <span>As many as you like, for the whole firm</span>
          </dt>
          <dd>{money(PER_MONTH)}</dd>
          <dd className={s.bar} style={share(PER_MONTH)} aria-hidden="true" />
        </div>
      </dl>
      <div className={s.sum}>
        <p aria-live="polite">
          <b>
            {cheaper === "single" ? "Pay per document" : "Take the month"} and keep {money(apart)}.
          </b>
        </p>
        <p>
          The sum: {pounds(PER_MONTH)} divided by {money(PER_DOCUMENT)} is{" "}
          {PER_MONTH / PER_DOCUMENT}. Up to {BREAK_EVEN - 1} documents, pay by the page. From{" "}
          {BREAK_EVEN}, the month costs less.
        </p>
        <p>
          Your first three documents are free and are not counted here. Signing is always free for
          the person who signs. Prices without VAT.
        </p>
      </div>
    </section>
  );
}
