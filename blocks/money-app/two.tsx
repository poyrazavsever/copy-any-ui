"use client";

import { type CSSProperties, useState } from "react";
import s from "./money-app.module.css";
import { BILLS, HOME, pounds } from "./month";

const NAMES = BILLS.filter((b) => b.home).map((b) => b.name.toLowerCase());

export function Two() {
  const [share, setShare] = useState(60);
  const noor = Math.round(HOME * share) / 100;
  const emil = Math.round((HOME - noor) * 100) / 100;
  return (
    <section className={s.two} aria-labelledby="two-title">
      <h2 id="two-title">One home, two wallets</h2>
      <p className={s.twoText}>
        {NAMES.slice(0, -1).join(", ").replace(/^r/, "R")} and {NAMES.at(-1)}: {pounds(HOME)}{" "}
        together. Split it down the middle or by what each of you earns. You see the shared bills of
        the other, and nothing else.
      </p>
      <div className={s.split} style={{ "--share": share } as CSSProperties}>
        <p className={s.noor}>
          Noor, {share}%<b>{pounds(noor)}</b>
        </p>
        <p className={s.emil}>
          Emil, {100 - share}%<b>{pounds(emil)}</b>
        </p>
        <span className={s.seam} aria-hidden="true" />
        <input
          type="range"
          min={30}
          max={70}
          step={5}
          value={share}
          aria-label="Share that Noor pays"
          aria-valuetext={`Noor ${pounds(noor)}, Emil ${pounds(emil)}`}
          onChange={(e) => setShare(Number(e.target.value))}
        />
      </div>
    </section>
  );
}
