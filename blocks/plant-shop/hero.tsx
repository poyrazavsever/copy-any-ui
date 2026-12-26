"use client";

import { type CSSProperties, useEffect, useState } from "react";
import s from "./plant-shop.module.css";
import { PlantView } from "./plant-view";

const stills: [string, string] = [
  "/blocks/plant-shop/hero-flat.webp",
  "/blocks/plant-shop/hero-up.webp",
];
const box: [number, number, number, number] = [-2.2, 2.2, -1.36, 2.3];

const hours = ["Early morning", "Morning", "Noon", "Afternoon", "Evening"];

export function Hero({ glaze }: { glaze: string }) {
  const [up, setUp] = useState(false);
  const [sun, setSun] = useState(-0.7);

  // The page opens on the pressed leaf; a moment later it stands up by itself.
  useEffect(() => {
    const t = setTimeout(() => setUp(true), 1100);
    return () => clearTimeout(t);
  }, []);

  return (
    <section
      className={s.hero}
      style={{ "--sun": sun } as CSSProperties}
      aria-labelledby="flatleaf-title"
    >
      <div className={s.sheet} aria-hidden="true">
        <span className={s.window} />
        <p>
          <i>Monstera deliciosa</i> Liebm.
          <br />
          Greenhouse 2, by the door
        </p>
      </div>
      <PlantView
        className={s.heroPlant}
        plant="monstera"
        up={up}
        sun={sun}
        glaze={glaze}
        box={box}
        stills={stills}
        eager
      />
      <div className={s.heroText}>
        <h1 id="flatleaf-title">
          <span>Pick it flat,</span> <span>take it home</span> <span>standing</span>
        </h1>
        <p>
          We press one of everything we grow, so you can see it plainly. Its sisters are in the
          greenhouse, in pots, and quite alive.
        </p>
        <div className={s.heroLinks}>
          <a className={s.button} href="#plants">
            Find one for your room
          </a>
          <button type="button" className={s.quiet} onClick={() => setUp(!up)}>
            {up ? "Press it again" : "Let it stand"}
          </button>
        </div>
      </div>
      <label className={s.sun}>
        <span>Move the sun, the plant will follow</span>
        <input
          type="range"
          min={-1}
          max={1}
          step={0.01}
          value={sun}
          aria-valuetext={hours[Math.round((sun + 1) * 2)]}
          onChange={(e) => setSun(Number(e.target.value))}
        />
      </label>
    </section>
  );
}
