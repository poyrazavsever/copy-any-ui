"use client";

import { type CSSProperties, useState } from "react";
import s from "./saas-loyalty.module.css";
import { COFFEE, type Deal, dealCost, ordinal, pounds } from "./sums";

const TRADES = {
  coffee: {
    name: "Coffee",
    many: "coffees",
    start: { ...COFFEE, every: 10, redeemed: 70 },
    price: { min: 150, max: 700, step: 10 },
    make: { min: 20, step: 5 },
    hint: "beans, milk, cup and lid",
  },
  haircut: {
    name: "Haircut",
    many: "haircuts",
    start: { price: 2200, make: 900, every: 10, redeemed: 80 },
    price: { min: 1000, max: 6000, step: 50 },
    make: { min: 100, step: 50 },
    hint: "the barber’s time and products",
  },
} as const;
type Name = keyof typeof TRADES;

const percent = (n: number) => `${n.toFixed(1)}%`;

function Slider(props: {
  label: string;
  hint?: string;
  text: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (n: number) => void;
}) {
  const { label, hint, text, value, min, max, step, onChange } = props;
  return (
    <label className={s.slider}>
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
      <output>{text}</output>
      <input
        type="range"
        aria-label={label}
        aria-valuetext={text}
        value={value}
        min={min}
        max={max}
        step={step}
        style={{ "--at": `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

export function Cost() {
  const [name, setName] = useState<Name>("coffee");
  const [deal, setDeal] = useState<Deal>(TRADES.coffee.start);
  const trade = TRADES[name];
  const sum = dealCost(deal);
  const top = (price: number) => Math.floor((price * 0.8) / trade.make.step) * trade.make.step;
  const set = (part: Partial<Deal>) => {
    const next = { ...deal, ...part };
    setDeal({ ...next, make: Math.min(next.make, top(next.price)) });
  };
  const columns = Array.from({ length: deal.every }, (_, i) => i + 1);

  return (
    <section className={s.cost} id="cost" aria-labelledby="cost-title">
      <div className={s.costHead}>
        <h2 id="cost-title">What the {ordinal(deal.every)} one really costs you</h2>
        <fieldset className={s.pair}>
          <legend className={s.hidden}>What do you sell?</legend>
          {(Object.keys(TRADES) as Name[]).map((key) => (
            <label key={key}>
              <input
                type="radio"
                name="thump-sell"
                checked={key === name}
                onChange={() => {
                  setName(key);
                  setDeal(TRADES[key].start);
                }}
              />
              <span>{TRADES[key].name}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className={s.sliders}>
        <Slider
          label="Your price"
          hint="without VAT"
          text={pounds(deal.price)}
          value={deal.price}
          {...trade.price}
          onChange={(price) => set({ price })}
        />
        <Slider
          label="What one costs to make"
          hint={trade.hint}
          text={pounds(deal.make)}
          value={deal.make}
          min={trade.make.min}
          max={top(deal.price)}
          step={trade.make.step}
          onChange={(make) => set({ make })}
        />
        <Slider
          label="Which one is free"
          text={`the ${ordinal(deal.every)}`}
          value={deal.every}
          min={5}
          max={12}
          step={1}
          onChange={(every) => set({ every })}
        />
        <Slider
          label="Full cards handed in"
          hint="the rest are forgotten"
          text={`${deal.redeemed} in 100`}
          value={deal.redeemed}
          min={10}
          max={100}
          step={5}
          onChange={(redeemed) => set({ redeemed })}
        />
      </div>

      <figure className={s.chart}>
        <div
          className={s.columns}
          role="img"
          aria-label={`One card: ${deal.every - 1} paid ${trade.many} at ${pounds(deal.price)}, each costing ${pounds(deal.make)} to make, then one free that brings in nothing.`}
          style={{ "--make": `${(deal.make / deal.price) * 100}%` } as CSSProperties}
        >
          {columns.map((n) => (
            <div key={n} data-free={n === deal.every || undefined}>
              <i>
                <b />
              </i>
              <span>{n === deal.every ? "free" : n}</span>
            </div>
          ))}
        </div>
        <figcaption>
          <span data-kind="keep">You keep {pounds(deal.price - deal.make)}</span>
          <span data-kind="make">Making it, {pounds(deal.make)}</span>
          <span data-kind="none">Not paid, {pounds(deal.price)}</span>
        </figcaption>
      </figure>

      <div className={s.answer}>
        <p aria-live="polite">
          <b>{percent(sum.extra.share)}</b>
          of the {pounds(sum.sales)} that 100 full cards bring in, when the free one is a visit you
          would not have had.
        </p>
        <table>
          <caption className={s.hidden}>The cost of 100 full cards, counted two ways</caption>
          <thead>
            <tr>
              <td />
              <th scope="col">An extra visit</th>
              <th scope="col">They would have paid</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{deal.redeemed} free ones cost you</th>
              <td>{pounds(sum.extra.lost)}</td>
              <td>{pounds(sum.instead.lost)}</td>
            </tr>
            <tr>
              <th scope="row">Part of your sales</th>
              <td>{percent(sum.extra.share)}</td>
              <td>{percent(sum.instead.share)}</td>
            </tr>
            <tr>
              <th scope="row">Extra {trade.many} that cover it</th>
              <td>{sum.extra.cover}</td>
              <td>{sum.instead.cover}</td>
            </tr>
          </tbody>
        </table>
        <small>
          The truth for your shop lies between the two columns. Rent and the price of Thump are not
          in these sums.
        </small>
      </div>
    </section>
  );
}
