"use client";

import { type CSSProperties, useState } from "react";
import { PHONE, PHONE_LINK, VILLAGES } from "./data";
import s from "./roofer.module.css";

const clock = (m: number) => {
  const h = Math.floor(m / 60);
  const rest = m % 60;
  if (!h) return `${m} minutes`;
  return `${h} h${rest ? ` ${rest} min` : ""}`;
};

export function Emergency() {
  const [at, setAt] = useState(2);
  const place = VILLAGES[at];
  return (
    <section className={s.urgent} id="emergency" aria-labelledby="urgent-title">
      <div className={s.urgentTop}>
        <h2 id="urgent-title">Water coming in now?</h2>
        <a className={s.bigPhone} href={PHONE_LINK}>
          {PHONE}
        </a>
      </div>

      <div className={s.road}>
        {VILLAGES.map((v, i) => (
          <button
            key={v.name}
            type="button"
            aria-pressed={i === at}
            style={{ "--at": v.miles / 18 } as CSSProperties}
            onClick={() => setAt(i)}
          >
            <b>{v.name}</b>
            <span>{v.miles ? `${v.miles} miles` : "Our yard"}</span>
          </button>
        ))}
      </div>

      <div className={s.urgentText}>
        <p className={s.arrive} aria-live="polite">
          {place.name}: usually with you in {clock(place.minutes)}, day or night.
        </p>
        <p>
          The emergency visit is £165. We sheet the hole, batten it down and take photos. If we do
          the repair later, the £165 comes off that bill. Further out than 18 miles, ring anyway and
          we will name someone closer.
        </p>
        <p>
          Keep away from lights and sockets that are wet. If you can reach the fuse box safely,
          switch that circuit off. Stay off the roof.
        </p>
      </div>
    </section>
  );
}
