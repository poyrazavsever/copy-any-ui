"use client";

import { Check, Plus } from "lucide-react";
import { animalOf, type Item, pick, pounds } from "./data";
import s from "./pet-shop.module.css";
import { useShop } from "./shop";

function Row({ item }: { item: Item }) {
  const { variant, has, toggle } = useShop();
  const name = pick(item.name, variant);
  const inside = has(item);
  return (
    <li>
      <div>
        <h4>{name}</h4>
        <p>{pick(item.why, variant)}</p>
      </div>
      <span className={s.price}>{pounds(pick(item.price, variant))}</span>
      <button
        type="button"
        className={s.add}
        aria-pressed={inside}
        aria-label={`${name} in the basket`}
        onClick={() => toggle(item)}
      >
        {inside ? <Check size={20} aria-hidden="true" /> : <Plus size={20} aria-hidden="true" />}
      </button>
    </li>
  );
}

export function NeedsList() {
  const { animal, variant, setVariant, addAll, has, openBasket } = useShop();
  const chosen = animalOf(animal);
  const sum = chosen.must.reduce((total, item) => total + pick(item.price, variant), 0);
  const all = chosen.must.every(has);

  return (
    <section className={s.list} id="list" aria-labelledby="list-title">
      <div className={s.listHead}>
        <h2 id="list-title">Six things for {chosen.variants[variant].phrase}</h2>
        <fieldset className={s.choice}>
          <legend>{chosen.choice}</legend>
          {chosen.variants.map((option, index) => (
            <label key={option.label}>
              <input
                type="radio"
                name="variant"
                checked={index === variant}
                onChange={() => setVariant(index)}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className={s.columns}>
        <div className={s.must}>
          <h3>Must have</h3>
          <ul>
            {chosen.must.map((item) => (
              <Row key={item.id} item={item} />
            ))}
          </ul>
          <div className={s.sum}>
            <p role="status">
              All six <b>{pounds(sum)}</b>
            </p>
            <button
              type="button"
              className={s.button}
              onClick={() => (all ? openBasket() : addAll(chosen.must))}
            >
              {all ? "Open the basket" : "Put all six in the basket"}
            </button>
          </div>
        </div>

        <div className={s.side}>
          <div className={s.nice}>
            <h3>Nice, later</h3>
            <ul>
              {chosen.nice.map((item) => (
                <Row key={item.id} item={item} />
              ))}
            </ul>
          </div>
          <p className={s.note}>{chosen.note}</p>
        </div>
      </div>

      <div className={s.not}>
        <h3>Not needed</h3>
        <dl>
          {chosen.not.map((item) => (
            <div key={pick(item.name, variant)}>
              <dt>
                <s>{pick(item.name, variant)}</s>
              </dt>
              <dd>{pick(item.why, variant)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
