"use client";

import type { CSSProperties } from "react";
import { metres, PRICE, pounds } from "./load";
import s from "./movers-boxes.module.css";
import { useMove } from "./store";

const POD = 8;
const PODS = [1, 2, 3, 4];

export function Storage() {
  const { load, quote, weeks, setWeeks } = useMove();
  const used = Math.ceil(load.volume / POD);
  return (
    <section className={s.storage} id="storage" aria-labelledby="storage-title">
      <div className={s.storeText}>
        <h2 id="storage-title">Keys not ready yet?</h2>
        <p>
          We drive your things to our dry store on Bobbin Yard and lock them in pods of {POD} m³.
          {load.volume > 0 &&
            ` Your ${metres(load.volume)} m³ ${used === 1 ? "fits in one pod" : `take ${used} pods`}.`}
        </p>
      </div>
      <div className={s.storePick}>
        <label htmlFor="weeks">
          {weeks ? `Keep it for ${weeks} ${weeks === 1 ? "week" : "weeks"}` : "No storage"}
        </label>
        <input
          id="weeks"
          type="range"
          min={0}
          max={12}
          value={weeks}
          onChange={(e) => setWeeks(Number(e.target.value))}
          style={{ "--at": `${(weeks / 12) * 100}%` } as CSSProperties}
        />
        <p>
          <b>{pounds(weeks * quote.storageWeek)}</b>
          {Math.ceil(load.volume)} m³ × {pounds(PRICE.storage)} = {pounds(quote.storageWeek)} a week
        </p>
      </div>
      <div className={s.pods} aria-hidden="true">
        {PODS.map((n) => {
          const fill = Math.min(1, Math.max(0, load.volume / POD - (n - 1)));
          return (
            <span key={n} className={s.pod}>
              <i style={{ transform: `scaleY(${fill})` }} />
              <b>{n}</b>
            </span>
          );
        })}
      </div>
    </section>
  );
}
