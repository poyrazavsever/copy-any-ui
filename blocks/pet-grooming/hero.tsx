"use client";

import { Foam } from "./foam";
import s from "./pet-grooming.module.css";
import { SERVICES } from "./prices";
import { useShop } from "./shop";

export function Hero() {
  const { choice, set, booked } = useShop();
  return (
    <section className={s.hero} id="top">
      <div className={s.heroText}>
        <h1>
          Wash, trim, <br />
          home by noon.
        </h1>
        <p>
          Two groomers, two baths and one dog each at a time. Bring yours in the morning and have
          the rest of the day together, clean.
        </p>
        <fieldset className={s.service}>
          <legend>What does your dog need?</legend>
          <div>
            {SERVICES.map((v) => (
              <label key={v.id}>
                <input
                  type="radio"
                  name="hero-service"
                  checked={choice.service === v.id}
                  onChange={() => set({ service: v.id })}
                />
                <span>{v.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <a className={s.button} href="#price">
          See time and price
        </a>
      </div>
      {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
      <img
        className={s.heroDog}
        src="/blocks/pet-grooming/collie.webp"
        alt="A white collie with a brown and black head, seen from the side"
        width={900}
        height={678}
      />
      <Foam id="hero" state={booked ? "rinsed" : choice.service === "nails" ? "off" : "on"} />
    </section>
  );
}
