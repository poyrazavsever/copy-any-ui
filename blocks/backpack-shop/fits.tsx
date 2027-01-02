"use client";

import { type CSSProperties, useState } from "react";
import s from "./backpack-shop.module.css";
import { CAPACITY, litres, pack, sum, THINGS, TRIPS, type Trip, thingsFor } from "./data";

const MARKS = [32, 24, 16, 8, 0];

export function Fits() {
  const [inside, setInside] = useState<string[]>(() => thingsFor("weekend"));
  const [refused, setRefused] = useState<{ id: string; turn: number } | null>(null);

  const total = sum(inside);
  const left = CAPACITY - total;
  const places = pack(inside);
  const trip = TRIPS.find((t) => {
    const need = thingsFor(t.id);
    return need.length === inside.length && need.every((id) => inside.includes(id));
  })?.id;

  const choose = (t: Trip) => {
    setRefused(null);
    setInside(thingsFor(t));
  };

  const toggle = (id: string) => {
    const thing = THINGS.find((t) => t.id === id);
    if (!thing) return;
    if (inside.includes(id)) {
      setRefused(null);
      setInside(inside.filter((x) => x !== id));
    } else if (thing.litres > left) {
      setRefused((r) => ({ id, turn: (r?.turn ?? 0) + 1 }));
    } else {
      setRefused(null);
      setInside([...inside, id]);
    }
  };

  const no = refused && THINGS.find((t) => t.id === refused.id);
  const message = no
    ? `${no.name} needs ${litres(no.litres)}. Take something out first.`
    : left === 0
      ? "Full. The top still rolls shut, just."
      : total === 0
        ? "Empty, and light as it gets."
        : `Room for ${litres(left)} more.`;

  return (
    <section className={s.fits} id="fits" aria-labelledby="fits-title">
      <div className={s.fitsHead}>
        <h2 id="fits-title">What fits in 32 litres</h2>
        <fieldset className={s.trips}>
          <legend className={s.srOnly}>Pack for</legend>
          {TRIPS.map((t) => (
            <label key={t.id}>
              <input
                type="radio"
                name="trip"
                checked={trip === t.id}
                onChange={() => choose(t.id)}
              />
              <span>{t.name}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className={s.cut} aria-hidden="true">
        <svg viewBox="0 0 520 660" aria-hidden="true">
          <g fill="none" stroke="#25323e" strokeWidth="24" strokeLinecap="round">
            <path d="M70 130C10 190 6 400 46 540M450 130C510 190 514 400 474 540" />
          </g>
          <path
            d="M84 92Q60 300 52 580Q52 644 116 644H404Q468 644 468 580Q460 300 436 92Z"
            fill="var(--cloth)"
          />
          <path
            d="M84 92Q60 300 52 580Q52 644 116 644H404Q468 644 468 580Q460 300 436 92Z"
            fill="url(#br-weave)"
          />
          <path d="M84 92 72 30Q260 62 448 30L436 92Z" fill="var(--cloth-deep)" />
          <rect x="90" y="92" width="340" height="522" rx="22" fill="var(--page-hollow)" />
        </svg>
        <div className={s.hold}>
          {THINGS.map((t, i) => {
            const at = places[t.id];
            return (
              <div
                key={t.id}
                className={s.bundle}
                data-kind={t.kind}
                data-tint={t.tint}
                data-in={Boolean(at)}
                style={
                  {
                    "--x": at ? at.x : 30,
                    "--y": at ? at.y : -26,
                    "--w": at ? at.w : 40,
                    "--h": at ? at.h : 14,
                    "--i": at ? i : 0,
                  } as CSSProperties
                }
              >
                <div>{at && at.w > 34 && at.h > 8 ? <span>{t.name}</span> : null}</div>
              </div>
            );
          })}
        </div>
        <ol className={s.marks}>
          {MARKS.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ol>
      </div>

      <div className={s.meter} data-full={left === 0} key={refused?.turn ?? "calm"} data-no={!!no}>
        <p className={s.count}>
          <b>{total}</b> of {CAPACITY} litres
        </p>
        <p role="status">{message}</p>
        <i style={{ "--fill": total / CAPACITY } as CSSProperties} />
      </div>

      <ul className={s.things}>
        {THINGS.map((t) => (
          <li key={t.id}>
            <label>
              <input
                type="checkbox"
                checked={inside.includes(t.id)}
                onChange={() => toggle(t.id)}
              />
              <i data-tint={t.tint} />
              <span>{t.name}</span>
              <b>{t.litres}</b>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
