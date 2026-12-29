"use client";

import { useState } from "react";
import s from "./car-dealer-used.module.css";
import { inText, pounds } from "./cars";
import { CarSelect } from "./compare";
import { NumberField } from "./costs";
import { goTo, toNumber, useYard } from "./yard-context";

const REPAIRS = [
  { id: "dent", name: "A dent in a door", cost: 90 },
  { id: "tyres", name: "Two worn tyres", cost: 140 },
  { id: "mot", name: "MOT runs out within three months", cost: 55 },
  { id: "light", name: "A warning light is on", cost: 180 },
  { id: "key", name: "Only one key", cost: 110 },
];

export function PartExchange() {
  const { car, setCarId, type } = useYard();
  const [worth, setWorth] = useState("2400");
  const [ticked, setTicked] = useState<string[]>(["dent", "key"]);

  const value = toNumber(worth);
  const repairs = REPAIRS.filter((r) => ticked.includes(r.id)).reduce((n, r) => n + r.cost, 0);
  const offer = Math.max(0, value - repairs);
  const rest = car.price - offer;

  return (
    <section className={s.swap} id="swap" aria-labelledby="swap-title">
      <div className={s.swapAsk}>
        <h2 id="swap-title">Now tell us about yours</h2>
        <p>
          We take off what the repair costs us and nothing more. Look your car up in any price
          guide, type the number, tick what is wrong.
        </p>
        <div className={s.worth}>
          <NumberField
            id="swap-worth"
            label="What the guide says your car is worth"
            before="£"
            after="says the price guide"
            value={worth}
            step={50}
            onChange={setWorth}
          />
        </div>
        <fieldset className={s.repairs}>
          <legend className={s.hidden}>What is wrong with your car</legend>
          {REPAIRS.map((r) => (
            <label key={r.id}>
              <input
                type="checkbox"
                checked={ticked.includes(r.id)}
                onChange={() =>
                  setTicked((t) => (t.includes(r.id) ? t.filter((x) => x !== r.id) : [...t, r.id]))
                }
              />
              <span>{r.name}</span>
              <span>less {pounds(r.cost)}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <div className={s.swapSum}>
        <p className={s.offer} aria-live="polite">
          <span>We would give you about</span>
          <b>{pounds(offer)}</b>
        </p>
        <dl>
          <div>
            <dt>
              <CarSelect
                id="swap-car"
                label="The car you want"
                value={car.id}
                onChange={setCarId}
              />
            </dt>
            <dd>{pounds(car.price)}</dd>
          </div>
          <div>
            <dt>{rest >= 0 ? "Left for you to pay" : "We would pay you"}</dt>
            <dd>{pounds(Math.abs(rest))}</dd>
          </div>
        </dl>
        <button
          type="button"
          className={s.solid}
          onClick={() => {
            type("deposit", String(offer));
            goTo("costs");
          }}
        >
          Use it as my deposit
        </button>
        <p className={s.small}>
          A guide until we have seen it. Bring the car, its logbook and every key, and drive the{" "}
          {inText(car)} while we look.
        </p>
      </div>
    </section>
  );
}
