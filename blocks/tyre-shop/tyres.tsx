"use client";

import { useShop } from "./shop-context";
import { each, FITTING, four, label, SEASONS, TIERS } from "./sizes";
import s from "./tyre-shop.module.css";
import { TreadStrip } from "./wheel";

export function Tyres() {
  const { size, season, setSeason, tier, setTier, setService } = useShop();
  const chosen = TIERS.find((t) => t.id === tier) ?? TIERS[1];
  return (
    <section className={s.tyres} id="tyres" aria-labelledby="tyres-title">
      <div className={s.tyresHead}>
        <h2 id="tyres-title" aria-live="polite">
          Three that fit <span className={s.nowrap}>{label(size)}</span>
        </h2>
        <fieldset className={s.seasons}>
          <legend className={s.hidden}>Season</legend>
          {SEASONS.map((x) => (
            <label key={x.id}>
              <input
                type="radio"
                name="season"
                checked={season === x.id}
                onChange={() => setSeason(x.id)}
              />
              <span>{x.name}</span>
            </label>
          ))}
        </fieldset>
        <p>{SEASONS.find((x) => x.id === season)?.note}</p>
      </div>

      <fieldset className={s.rows}>
        <legend className={s.hidden}>Choose a set of four</legend>
        {TIERS.map((t) => (
          <label key={t.id} className={s.row}>
            <input
              type="radio"
              name="tier"
              checked={tier === t.id}
              onChange={() => setTier(t.id)}
            />
            <TreadStrip season={season} tier={t.id} />
            <span className={s.rowName}>
              <b>{t.rank}</b>
              <span>
                {t.maker}. {t.text}
              </span>
            </span>
            <span className={s.spec}>
              <span>Wet grip {t.grip}</span>
              <span>{t.noise} dB</span>
              <span>{t.ready}</span>
            </span>
            <span className={s.rowPrice}>
              <b>£{four(size, season, t.id)}</b>
              <span>
                4 × £{each(size, season, t.id)} + £{4 * FITTING} fitting
              </span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className={s.tyresEnd}>
        <button
          type="button"
          className={s.button}
          onClick={() => {
            setService("fit");
            // A hash jump also moves the keyboard's starting point to the booking.
            window.location.hash = "book";
          }}
        >
          Book the {chosen.maker} set, £{four(size, season, tier)}
        </button>
        <p>
          Fitting covers balancing, new valves and taking the old tyres away. We check the load and
          speed rating for your car before anything is ordered.
        </p>
      </div>
    </section>
  );
}
