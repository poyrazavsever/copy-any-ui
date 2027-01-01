"use client";

import { MONTHS, waterWord } from "./data";
import s from "./lake-sauna.module.css";
import { useWater } from "./water";

export function Lake() {
  const { month, setMonth, lake } = useWater();
  return (
    <section className={s.water} id="water" aria-labelledby="water-title">
      <div className={s.mist}>
        {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
        <img
          src="/blocks/lake-sauna/mist.webp"
          alt="Mist over a dark lake, a few ducks on the water"
          width={1000}
          height={527}
          loading="lazy"
        />
      </div>
      <p className={s.degrees}>
        {lake}
        <span className={s.hide}> degrees</span>
        <i className={s.ring} aria-hidden="true" />
      </p>
      <div className={s.waterText}>
        <h2 id="water-title">The water in {MONTHS[month].name}</h2>
        <p aria-live="polite">{waterWord(lake)}</p>
      </div>
      <fieldset className={s.year}>
        <legend className={s.hide}>Month</legend>
        {MONTHS.map((m, i) => (
          <label key={m.name}>
            <input
              type="radio"
              name="month"
              checked={i === month}
              onChange={() => setMonth(i)}
              aria-label={`${m.name}, ${m.degrees} degrees`}
            />
            <span aria-hidden="true">
              <i style={{ height: `${m.degrees * 4}%` }} />
            </span>
            <b aria-hidden="true">
              {m.name.slice(0, 1)}
              <span>{m.name.slice(1, 3)}</span>
            </b>
          </label>
        ))}
      </fieldset>
    </section>
  );
}
