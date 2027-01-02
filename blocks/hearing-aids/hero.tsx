"use client";

import { useChoice } from "./choice";
import { PRICE, pounds } from "./data";
import { Device } from "./device";
import s from "./hearing-aids.module.css";
import { TonePicker } from "./tone-picker";

export function Hero() {
  const { tone } = useChoice();
  return (
    <section className={s.hero}>
      <div className={s.heroText}>
        <h1>For the voice across the table</h1>
        <p>
          Corrow is a small hearing aid that sits behind your ear. It weighs 2.6 grams, less than a
          five pence piece, and runs all day on one charge.
        </p>
        <div className={s.actions}>
          <a className={s.button} href="#fitting">
            Book a fitting
          </a>
          <a className={s.textLink} href="#price">
            {pounds(PRICE.both)} for both ears
          </a>
        </div>
      </div>
      <div className={s.heroArt}>
        <div className={s.heroDevice}>
          <Device id="hero" tone={tone} />
        </div>
        <TonePicker name="hero-tone" />
      </div>
    </section>
  );
}
