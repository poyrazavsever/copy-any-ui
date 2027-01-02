"use client";

import { Check } from "lucide-react";
import { useChoice } from "./choice";
import { type Ears, EXTRAS, PRICE, pounds, total } from "./data";
import { Device } from "./device";
import s from "./hearing-aids.module.css";
import { TonePicker } from "./tone-picker";

const SIZES: { id: Ears; name: string; note: string }[] = [
  { id: "one", name: "One ear", note: pounds(PRICE.one) },
  { id: "both", name: "Both ears", note: pounds(PRICE.both) },
];

export function Price() {
  const { tone, ears, setEars, extras, toggleExtra } = useChoice();
  const sum = total(ears, extras);
  return (
    <section className={s.price} id="price" aria-labelledby="price-title">
      <div className={s.priceArt} data-ears={ears}>
        <div className={s.left1}>
          <Device id="price-left" tone={tone} side="left" />
        </div>
        <div className={s.right1}>
          <Device id="price-right" tone={tone} />
        </div>
      </div>
      <div className={s.priceForm}>
        <h2 id="price-title">One price, fitting and all</h2>
        <p className={s.sum} aria-live="polite">
          <strong>{pounds(sum)}</strong>
          <span>
            {ears === "both"
              ? `${pounds(PRICE.both / 2)} an ear, ${pounds(PRICE.one * 2 - PRICE.both)} less than two singles`
              : "for one hearing aid, left or right"}
          </span>
        </p>
        <fieldset className={s.ears}>
          <legend className={s.hidden}>How many</legend>
          {SIZES.map((e) => (
            <label key={e.id}>
              <input
                type="radio"
                name="ears"
                checked={ears === e.id}
                onChange={() => setEars(e.id)}
              />
              <span>
                <b>{e.name}</b>
                <small>{e.note}</small>
              </span>
            </label>
          ))}
        </fieldset>
        <TonePicker name="price-tone" />
        <fieldset className={s.extras}>
          <legend>If you like</legend>
          {EXTRAS.map((e) => (
            <label key={e.id}>
              <input
                type="checkbox"
                checked={extras.includes(e.id)}
                onChange={() => toggleExtra(e.id)}
              />
              <i aria-hidden="true">
                <Check />
              </i>
              <span>
                <b>{e.name}</b>
                <small>{e.note}</small>
              </span>
              <em>+{pounds(e.price)}</em>
            </label>
          ))}
        </fieldset>
        <p className={s.included}>
          Always in the price: the hearing test, the fitting, the charging case, every adjustment,
          60 days to change your mind and a four-year guarantee.
        </p>
        <a className={s.button} href="#fitting">
          Book a fitting
        </a>
      </div>
    </section>
  );
}
