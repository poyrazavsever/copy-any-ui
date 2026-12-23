"use client";

import { type CSSProperties, useState } from "react";
import { Odometer } from "./odometer";
import s from "./price-slider.module.css";

/** Graduated price: each band is charged at its own rate, in cents. Bands must be ascending. */
export type Band = { upTo: number; cents: number };

const count = new Intl.NumberFormat("en-US");
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** Slider stops: even steps for the thumb, rounder and larger numbers as the volume grows. */
function stops(max: number) {
  const list: number[] = [];
  for (
    let v = 50;
    v < max;
    v += v < 200 ? 10 : v < 1000 ? 20 : v < 5000 ? 100 : v < 10000 ? 200 : 500
  )
    list.push(v);
  return [...list, max];
}

export function Calculator({ bands, start }: { bands: Band[]; start: number }) {
  const max = bands[bands.length - 1].upTo;
  const values = stops(max);
  const [at, setAt] = useState(() => Math.max(0, values.indexOf(start)));
  const parcels = values[at];

  const lines = bands.map((band, i) => {
    const floor = i ? bands[i - 1].upTo : 0;
    const used = Math.max(0, Math.min(parcels, band.upTo) - floor);
    return { ...band, first: i === 0, used, sum: used * band.cents };
  });
  const total = lines.reduce((sum, l) => sum + l.sum, 0);
  const printed = lines.filter((l) => l.used > 0).length;
  const each = money.format(total / parcels / 100);
  const summary = `${money.format(total / 100)} a month`;

  return (
    <div className={s.receipt} style={{ "--rows": bands.length } as CSSProperties}>
      <div className={s.machine}>
        <div className={s.card}>
          <div className={s.row}>
            <label htmlFor="price-slider-range">Parcels a month</label>
            <output htmlFor="price-slider-range">{count.format(parcels)}</output>
          </div>
          <div className={s.slider} style={{ "--at": at / (values.length - 1) } as CSSProperties}>
            <span className={s.track} aria-hidden="true">
              <span className={s.fill} />
            </span>
            <span className={s.rail} aria-hidden="true">
              <span className={s.thumb} />
            </span>
            <input
              id="price-slider-range"
              type="range"
              min={0}
              max={values.length - 1}
              value={at}
              onChange={(e) => setAt(Number(e.target.value))}
              aria-valuetext={`${count.format(parcels)} parcels, ${summary}`}
            />
          </div>
          <div className={s.ends} aria-hidden="true">
            <span>{values[0]}</span>
            <span>{count.format(max)}</span>
          </div>

          <div className={s.total}>
            <p className={s.price}>
              <span className={s.srOnly}>{summary}</span>
              <span className={s.sign} aria-hidden="true">
                $
              </span>
              <Odometer value={Math.round(total / 100)} places={4} />
            </p>
            <p className={s.each}>
              {total
                ? `a month, about ${each} a parcel`
                : `a month, the first ${bands[0].upTo} are on us`}
            </p>
          </div>

          <div className={s.actions}>
            <a className={s.primary} href="#start">
              Start sending
            </a>
            <a className={s.secondary} href="#talk">
              Talk to a person
            </a>
          </div>
        </div>
      </div>

      {/* The paper is always full length; it slides out from behind the card one line at a time. */}
      <div className={s.feed}>
        <div className={s.printing}>
          <ul
            className={s.paper}
            style={{ "--hidden": bands.length - printed } as CSSProperties}
            aria-label="What the price is made of"
          >
            {lines.toReversed().map((l) => {
              // A line on its way back in keeps a believable last figure instead of a zero.
              const used = l.used || 100;
              return (
                <li key={l.upTo} className={s.line} aria-hidden={l.used === 0 || undefined}>
                  <span>
                    {l.first
                      ? `First ${count.format(used)} parcels`
                      : `${count.format(used)} parcels`}
                    <span className={s.rate}>
                      {l.cents ? ` at ${money.format(l.cents / 100)}` : " are free"}
                    </span>
                  </span>
                  <span>{money.format((used * l.cents) / 100)}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
