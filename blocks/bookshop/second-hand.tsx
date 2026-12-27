"use client";

import { type CSSProperties, useState } from "react";
import { byId, pounds } from "./books";
import s from "./bookshop.module.css";
import { Cover } from "./covers";

const LIVES = [
  {
    name: "Read once",
    part: 60,
    why: "Straight spine, clean pages. You could give it as a present.",
  },
  {
    name: "Well read",
    part: 45,
    why: "The spine has a line or two. Every page is there and flat.",
  },
  {
    name: "Lived in",
    part: 30,
    why: "Tea, sun, a folded corner. Somebody loved the middle chapters.",
  },
  { name: "Held by tape", part: 10, why: "It has all its words. Good for the bath or the beach." },
];

/** Prices end on a whole or a half pound, always rounded down. */
export const usedPrice = (fresh: number, part: number) =>
  Math.max(0.5, Math.floor((fresh * part) / 50) / 2);

export function SecondHand() {
  const [fresh, setFresh] = useState(14);
  const [life, setLife] = useState(1);
  const { part, why } = LIVES[life];
  const price = usedPrice(fresh, part);
  return (
    <section className={s.used} id="second-hand" aria-labelledby="used-title">
      <div className={s.usedText}>
        <h2 id="used-title">What a used book costs, and why</h2>
        <label className={s.slider}>
          <span>
            It cost <output>{pounds(fresh)}</output> new
          </span>
          <input
            type="range"
            min={6}
            max={30}
            value={fresh}
            onChange={(e) => setFresh(Number(e.target.value))}
            style={{ "--at": (fresh - 6) / 24 } as CSSProperties}
          />
        </label>
        <fieldset className={s.lives}>
          <legend className={s.hidden}>What kind of life has it had?</legend>
          {LIVES.map((l, i) => (
            <label key={l.name}>
              <input type="radio" name="life" checked={i === life} onChange={() => setLife(i)} />
              <span>{l.name}</span>
              <span>{l.part}%</span>
            </label>
          ))}
        </fieldset>
        <p>{why}</p>
      </div>
      <div className={s.worn} data-life={life} aria-hidden="true">
        <Cover book={byId("walks")} />
        <svg viewBox="0 0 200 290" aria-hidden="true">
          <path data-from="1" d="M13 0c2 90-2 190 1 290M20 20c1 60-1 120 0 200" />
          <path data-from="2" d="M0 60c30 8 44 2 70 18M200 214c-34-4-60 10-84 4" />
          <circle data-from="2" cx="136" cy="222" r="30" />
          <path data-from="2" data-corner="" d="M203-3v47l-47-47Z" />
          <path data-from="2" data-fold="" d="M156 0l44 44h-40a4 4 0 0 1-4-4Z" />
          <path
            data-from="3"
            data-tape=""
            d="m-8 92 60-14 5 24-60 14ZM-8 214l56 10-4 24-56-10ZM128 262l60-22 9 22-60 22Z"
          />
        </svg>
      </div>
      <dl className={s.sums} aria-live="polite">
        <div>
          <dt>You pay us</dt>
          <dd>{pounds(price)}</dd>
        </div>
        <div>
          <dt>We pay you, as credit</dt>
          <dd>{pounds(price / 2)}</dd>
        </div>
      </dl>
    </section>
  );
}
