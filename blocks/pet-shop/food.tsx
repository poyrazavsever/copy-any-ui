"use client";

import { type CSSProperties, type FormEvent, useState } from "react";
import { animalOf, EXTRA, gramsADay, pick, pounds, rationOf, refillOf } from "./data";
import s from "./pet-shop.module.css";
import { useShop } from "./shop";

const DAYS = ["1st", "8th", "15th", "22nd"];

export function Food() {
  const { animal, variant } = useShop();
  // A new animal starts with its own weight and a fresh refill form.
  return <Calculator key={`${animal}-${variant}`} />;
}

function Calculator() {
  const { animal, variant } = useShop();
  const chosen = animalOf(animal);
  const ration = rationOf(animal, variant);
  const [n, setN] = useState(ration.start);
  const [extra, setExtra] = useState(true);
  const [day, setDay] = useState(DAYS[0]);
  const [done, setDone] = useState(false);

  const [low, high] = gramsADay(animal, variant, n);
  const { days, every, packs } = refillOf(animal, variant, n);
  const show = (value: number) => value.toFixed(ration.digits);
  const food = chosen.must.find((item) => item.id === "food") ?? chosen.must[0];
  const more = chosen.must.find((item) => item.id === EXTRA[animal]) ?? chosen.must[0];
  const foodPrice = packs * pick(food.price, variant);
  const total = foodPrice + (extra ? pick(more.price, variant) : 0);
  const rhythm = every === 1 ? "every month" : `every ${every} months`;
  const lasts =
    days > 180
      ? `One ${ration.packs} will outlast its freshness, so replace it after six months.`
      : `One ${ration.packs} lasts about ${days} days.`;

  const start = (event: FormEvent) => {
    event.preventDefault();
    setDone(true);
  };

  return (
    <section className={s.food} id="food" aria-labelledby="food-title">
      <div className={s.calc}>
        <h2 id="food-title">How much a day?</h2>
        <p className={s.grams} role="status">
          <b>
            {show(low)} to {show(high)}
          </b>
          <span>grams of {animal === "rabbit" ? "pellets" : "food"} a day</span>
        </p>
        <label className={s.slider}>
          <span>
            {ration.label}
            <output>
              {n} {ration.unit}
            </output>
          </span>
          <input
            type="range"
            min={ration.min}
            max={ration.max}
            step={ration.step}
            value={n}
            aria-valuetext={`${n} ${ration.unit}`}
            style={
              {
                "--fill": `${((n - ration.min) / (ration.max - ration.min)) * 100}%`,
              } as CSSProperties
            }
            onChange={(event) => {
              setN(Number(event.target.value));
              setDone(false);
            }}
          />
        </label>
        <p>{ration.also}</p>
        <p className={s.careful}>
          A starting point for healthy adults on the food from our list. Other brands differ, so
          check the pack. Pregnant, ill or losing weight? Ask your vet first.
        </p>
      </div>

      <form className={s.refill} onSubmit={start}>
        <h3>Refill, {rhythm}</h3>
        <p>{lasts} We pack the next one before you run out.</p>
        <ul>
          <li>
            <span>
              {packs > 1 && `${packs} x `}
              {pick(food.name, variant)}
            </span>
            <span>{pounds(foodPrice)}</span>
          </li>
          <li>
            <label>
              <input
                type="checkbox"
                checked={extra}
                onChange={(event) => {
                  setExtra(event.target.checked);
                  setDone(false);
                }}
              />
              {pick(more.name, variant)}
            </label>
            <span>{pounds(pick(more.price, variant))}</span>
          </li>
          <li>
            <b>Each time</b>
            <b>{pounds(total)}</b>
          </li>
        </ul>
        <fieldset className={s.choice}>
          <legend>Ready to collect on the</legend>
          {DAYS.map((option) => (
            <label key={option}>
              <input
                type="radio"
                name="refill-day"
                checked={option === day}
                onChange={() => {
                  setDay(option);
                  setDone(false);
                }}
              />
              <span>{option}</span>
            </label>
          ))}
        </fieldset>
        <label className={s.field}>
          <span>Mobile, for one text when it is packed</span>
          <input type="tel" name="mobile" autoComplete="tel" required minLength={7} />
        </label>
        <button type="submit" className={s.button}>
          Start the refill
        </button>
        <p role="status" className={s.small}>
          {done
            ? `Done. Ready on the ${day}, ${rhythm}, ${pounds(total)} each time.`
            : "Pay when you collect. Skip or stop with a text. If we are closed that day, it is ready the day after."}
        </p>
      </form>
    </section>
  );
}
