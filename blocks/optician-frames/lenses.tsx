"use client";

import { LENSES, lensPath } from "./frames";
import s from "./optician-frames.module.css";
import { useShop } from "./state";

/** The chosen frame's own lens, cut into the distances it is made for. Ten units are one millimetre. */
function Zones() {
  const { frame, colour, lens } = useShop();
  const y = (v: number) => Math.round(v * frame.height * 5);
  return (
    <svg className={s.zones} viewBox="-330 -300 660 600" aria-hidden="true">
      <defs>
        <clipPath id="optician-zone">
          <path d={lensPath(frame, 1, false, true)} transform="scale(10)" />
        </clipPath>
      </defs>
      <path d={lensPath(frame, 1, true, true)} transform="scale(10)" fill={colour.fill} />
      <g clipPath="url(#optician-zone)">
        <rect x="-330" y="-300" width="660" height="600" className={s.zoneBase} />
        {lens.id === "single" && (
          <text y="14" className={s.zoneBig}>
            One distance
          </text>
        )}
        {lens.id === "desk" && (
          <>
            <rect x="-330" y={y(0.15)} width="660" height="400" className={s.zoneNear} />
            <text y={y(-0.35)}>Screen</text>
            <text y={y(0.62)} className={s.onNear}>
              Page
            </text>
          </>
        )}
        {lens.id === "vari" && (
          <>
            <rect x="-330" y="-300" width="660" height="600" className={s.zoneSoft} />
            <path
              className={s.zoneBase}
              d={`M-330 -300H330V${y(-0.1)}C200 ${y(-0.1)} 84 ${y(-0.1)} 80 ${y(0.2)}H-80C-84 ${y(-0.1)} -200 ${y(-0.1)} -330 ${y(-0.1)}Z`}
            />
            <rect x="-80" y={y(0.02)} width="160" height={y(0.37)} className={s.zoneMid} />
            <path
              className={s.zoneNear}
              d={`M-80 ${y(0.38)}H80C100 ${y(0.5)} 150 ${y(0.6)} 150 ${y(1.1)}H-150C-150 ${y(0.6)} -100 ${y(0.5)} -80 ${y(0.38)}Z`}
            />
            <text y={y(-0.42)}>Road</text>
            <text y={y(0.2) + 11}>Screen</text>
            <text y={y(0.66) + 11} className={s.onNear}>
              Page
            </text>
          </>
        )}
      </g>
    </svg>
  );
}

export function Lenses() {
  const { frame, colour, lens, setLens, total, setKept } = useShop();
  function keep() {
    setKept(true);
    const book = document.getElementById("book");
    book?.scrollIntoView();
    book?.querySelector<HTMLInputElement>("input:checked")?.focus({ preventScroll: true });
  }
  return (
    <section className={s.lenses} id="lenses" aria-labelledby="lenses-title">
      <h2 id="lenses-title">Three lenses. One price each.</h2>
      <Zones />
      <div className={s.lensPick}>
        <fieldset>
          <legend className={s.hidden}>Lens</legend>
          {LENSES.map((l) => (
            <label key={l.id}>
              <input type="radio" name="lens" checked={l === lens} onChange={() => setLens(l)} />
              <span className={s.lensName}>{l.name}</span>
              <span className={s.lensPrice}>£{l.price}</span>
              <span className={s.lensText}>{l.text}</span>
            </label>
          ))}
        </fieldset>
        <div className={s.total}>
          <p aria-live="polite">
            <span>
              {frame.name} in {colour.name} £{frame.price}, lenses £{lens.price}
            </span>
            <b>£{total}</b>
          </p>
          <button type="button" className={s.button} onClick={keep}>
            Keep this pair and book
          </button>
          <p className={s.small}>
            Both lenses, scratch coating and fitting are in the price. Ready in about seven working
            days.
          </p>
        </div>
      </div>
    </section>
  );
}
