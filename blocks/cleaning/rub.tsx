"use client";

import { type CSSProperties, useState } from "react";
import s from "./cleaning.module.css";

export type Job = { name: string; text: string; src: string; alt: string; from: number };

/** One surface before and after, with a slider that does the scrubbing. */
export function Rub({ name, text, src, alt, from }: Job) {
  const [at, setAt] = useState(from);
  return (
    <li style={{ "--at": `${at}%` } as CSSProperties}>
      <div className={s.pair}>
        {/* biome-ignore lint/performance/noImgElement: a block is one file with plain images */}
        <img
          src={`/blocks/cleaning/${src}.webp`}
          alt={alt}
          width={1000}
          height={640}
          loading="lazy"
        />
        {/* biome-ignore lint/performance/noImgElement: a block is one file with plain images */}
        <img
          src={`/blocks/cleaning/${src}-before.webp`}
          alt=""
          width={1000}
          height={640}
          loading="lazy"
        />
        <i />
      </div>
      <div className={s.job}>
        <h3>{name}</h3>
        <p>{text}</p>
        <label>
          <span>Before</span>
          <input
            type="range"
            min={0}
            max={100}
            value={at}
            aria-label={`Scrub: ${name}`}
            aria-valuetext={`${at}% clean`}
            onChange={(event) => setAt(Number(event.target.value))}
          />
          <span>After</span>
        </label>
      </div>
    </li>
  );
}
