"use client";

import type { CSSProperties } from "react";
import { Hand } from "./hand";
import { useLook } from "./look-context";
import { nailForm, nailPath } from "./nail";
import s from "./nail-bar.module.css";
import { duration, LENGTHS, lengthOf, POLISHES, polishOf, quote, SHAPES, SKINS } from "./studio";

export function Hero() {
  const look = useLook();
  const { shape, length, polish, skin, extras, set } = look;
  const bill = quote({ ...look, tidy: false });
  const chip = nailPath(16, 34, nailForm(16, 34, shape, "medium"));

  return (
    <section className={s.hero} id="top" aria-labelledby="hero-title">
      <h1 id="hero-title">Try the colour first</h1>
      <p className={s.intro}>
        Sixteen polishes, three shapes, one hand to borrow. Choose until it looks like you, then
        book exactly that.
      </p>
      <Hand />

      <div className={s.look}>
        <p className={s.lookName} aria-live="polite">
          <strong>{polishOf(polish).name}</strong>
          <span>
            {lengthOf(length).name}, {shape}, gel
            {extras.length > 0 && `, plus ${extras.length} extra${extras.length > 1 ? "s" : ""}`}
          </span>
        </p>
        <p className={s.lookPrice}>
          <strong>£{bill.price}</strong>
          <span>{duration(bill.minutes)}</span>
        </p>
        <button
          type="button"
          className={s.button}
          onClick={() => {
            set({ tidy: false });
            document.getElementById("book")?.scrollIntoView();
          }}
        >
          Book this look
        </button>
      </div>

      <div className={s.counter}>
        <fieldset className={s.chips}>
          <legend className={s.hidden}>Polish</legend>
          {POLISHES.map((p) => (
            <label key={p.id} title={p.name}>
              <input
                type="radio"
                name="nb-polish"
                checked={polish === p.id}
                onChange={() => set({ polish: p.id, tidy: false })}
              />
              <svg viewBox="-19 -27 38 66" aria-hidden="true">
                <path d={chip} fill={p.hex} stroke="var(--sec-line)" />
                <path
                  d="M-6 20V-4"
                  stroke="#fff"
                  strokeOpacity=".4"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
              <span className={s.hidden}>{p.name}</span>
            </label>
          ))}
        </fieldset>

        <div className={s.choices}>
          <fieldset className={s.choice}>
            <legend>Shape</legend>
            <div>
              {SHAPES.map((o) => (
                <label key={o.id}>
                  <input
                    type="radio"
                    name="nb-shape"
                    checked={shape === o.id}
                    onChange={() => set({ shape: o.id, tidy: false })}
                  />
                  <span>{o.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className={s.choice}>
            <legend>Length</legend>
            <div>
              {LENGTHS.map((o) => (
                <label key={o.id}>
                  <input
                    type="radio"
                    name="nb-length"
                    checked={length === o.id}
                    onChange={() => set({ length: o.id, tidy: false })}
                  />
                  <span>{o.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className={`${s.choice} ${s.skins}`}>
            <legend>Skin</legend>
            <div>
              {SKINS.map((o) => (
                <label key={o.id} title={o.name}>
                  <input
                    type="radio"
                    name="nb-skin"
                    checked={skin === o.id}
                    onChange={() => set({ skin: o.id })}
                  />
                  <i style={{ "--tone": o.base } as CSSProperties} />
                  <span className={s.hidden}>{o.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </div>
    </section>
  );
}
