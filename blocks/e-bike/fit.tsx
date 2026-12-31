"use client";

import { Bike } from "./bike";
import s from "./e-bike.module.css";
import { post, SIZES, saddleFor, saddleGround, sizeFor, WHEEL } from "./geometry";
import { Swatches, useBike } from "./store";

/** Body height sets the frame size and lifts the saddle in the drawing. */
export function Fit() {
  const { height, setHeight, paint } = useBike();
  const size = sizeFor(height);
  const saddle = saddleFor(height);
  const top = post(saddle).y - 16;
  return (
    <section className={s.fit} id="fit" aria-labelledby="fit-title">
      <div className={s.fitText}>
        <h2 id="fit-title">Made to your height</h2>
        <p>Three frames, one long seat post. Tell us how tall you are and the bike sets itself.</p>
        <label className={s.slide}>
          <span>
            You are <output>{height} cm</output> tall
          </span>
          <input
            type="range"
            min={150}
            max={198}
            value={height}
            aria-valuetext={`${height} centimetres, size ${size}`}
            onChange={(e) => setHeight(Number(e.target.value))}
          />
        </label>
        <p className={s.sizeWord} aria-live="polite">
          <b>{size}</b>
          <span>
            for {SIZES[size].from} to {SIZES[size].to} cm, shown in {paint.name}
          </span>
        </p>
        <Swatches name="fit-paint" />
      </div>
      <div className={s.fitStage}>
        <svg viewBox="-560 -860 2060 1230" className={s.bike} aria-hidden="true">
          <path d={`M-560 ${WHEEL + 1}H1500`} className={s.floor} />
          <path
            d={`M-470 ${WHEEL}V${top}M-500 ${top}H${post(saddle).x - 150}M-500 ${WHEEL}H-440`}
            className={s.measure}
          />
          <Bike size={size} saddle={saddle} />
        </svg>
        <p className={s.saddleNote} style={{ top: `${((top + 860) / 1230) * 100}%` }}>
          <b>{saddleGround(height)} cm</b> to the saddle
        </p>
      </div>
    </section>
  );
}
