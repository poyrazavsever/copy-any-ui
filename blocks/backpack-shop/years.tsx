"use client";

import { MoveHorizontal } from "lucide-react";
import { type CSSProperties, useState } from "react";
import s from "./backpack-shop.module.css";
import { Bag } from "./bag";

export function Years() {
  const [cut, setCut] = useState(50);
  return (
    <section className={s.years} id="years" aria-labelledby="years-title">
      <div className={s.yearsHead}>
        <h2 id="years-title">Two years later</h2>
        <p>
          Zofia, who cuts our cloth, has carried the same bag to work since it was made. It does not
          look new, and we would rather you knew.
        </p>
      </div>
      <div className={s.compare} style={{ "--cut": `${cut}%` } as CSSProperties}>
        <Bag worn title="The same bag after two years: paler, scuffed, with a blue patch" />
        <div className={s.fresh}>
          <Bag title="The bag on its first day" />
        </div>
        <i aria-hidden="true">
          <MoveHorizontal size={22} />
        </i>
        <input
          type="range"
          min={0}
          max={100}
          value={cut}
          aria-label="Compare the first day with two years later"
          aria-valuetext={`${cut} per cent new bag`}
          onChange={(e) => setCut(Number(e.target.value))}
        />
        <p aria-hidden="true">
          <span>First day</span>
          <span>Two years</span>
        </p>
      </div>
      <dl>
        <div>
          <dt>The colour went first</dt>
          <dd>Sun and rain took it down a shade by the first autumn.</dd>
        </div>
        <div>
          <dt>A gate tore the pocket</dt>
          <dd>A patch, sewn on at the kitchen table. Still there.</dd>
        </div>
        <div>
          <dt>One buckle cracked</dt>
          <dd>It got shut in a car door. {"£4"}, and only white was left.</dd>
        </div>
      </dl>
    </section>
  );
}
