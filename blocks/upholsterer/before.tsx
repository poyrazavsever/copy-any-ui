"use client";

import { ChevronsLeftRight } from "lucide-react";
import { type CSSProperties, useState } from "react";
import { CloseUp } from "./chair";
import { fabricOf } from "./data";
import s from "./upholsterer.module.css";

export function Before() {
  const [cut, setCut] = useState(50);
  return (
    <section className={s.before} aria-labelledby="before-title">
      <div className={s.beforeText}>
        <h2 id="before-title">Forty years of sitting</h2>
        <p>
          This one came from Stanmoor with two broken springs, a split arm and a button in an
          envelope. It went home in Cherry velvet, on the frame it was born with.
        </p>
      </div>
      <div className={s.compare} style={{ "--cut": `${cut}%` } as CSSProperties}>
        <CloseUp className={s.shot} />
        <CloseUp className={`${s.shot} ${s.after}`} fabric={fabricOf("cherry")} />
        <span className={s.handle} aria-hidden="true">
          <i>
            <ChevronsLeftRight />
          </i>
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={cut}
          onChange={(e) => setCut(Number(e.target.value))}
          aria-label="Slide between before and after"
          aria-valuetext={`${cut}% before, ${100 - cut}% after`}
        />
      </div>
      <p className={s.sides}>
        <span>Before</span>
        <span>After</span>
      </p>
    </section>
  );
}
