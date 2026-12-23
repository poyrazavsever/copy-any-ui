"use client";

import { type CSSProperties, useState } from "react";
import s from "./dentist.module.css";

/** Price a month by the number of people on the plan. */
const MONTHLY = [16, 30, 42, 52, 60, 66];
/** Two check-ups at £55 and two cleanings at £60, each year. */
const EACH_YEAR = 2 * 55 + 2 * 60;
const WORDS = ["just you", "two of you", "three of you", "four of you", "five of you", "all six"];

/** A mouth between two corners; `bend` pulls the middle down into a smile and lifts the corners. */
function Face({ bend }: { bend: number }) {
  const lift = bend * 13;
  const wide = 40 + bend * 17;
  const mouth = `M${80 - wide} ${52 - lift}Q80 ${52 + bend * 56} ${80 + wide} ${50 - lift * 1.3}`;
  return (
    <svg className={s.face} viewBox="0 0 160 100" aria-hidden="true">
      <circle cx="66" cy="22" r="8" />
      <circle cx="98" cy="17" r="8" />
      <path style={{ d: `path("${mouth}")` } as CSSProperties} d={mouth} />
    </svg>
  );
}

export function Plan() {
  const [people, setPeople] = useState(4);
  const plan = MONTHLY[people - 1] * 12;
  const each = EACH_YEAR * people;
  const saved = Math.round((1 - plan / each) * 100);
  return (
    <div className={s.planGrid}>
      <div className={s.planText}>
        <h2 id="plan-title">Bring the family. The more of you, the less it costs.</h2>
        <p>
          The plan covers two check-ups and two cleanings a year for everyone on it, X-rays
          included, and takes a tenth off anything else you need.
        </p>
        <label className={s.people}>
          <span>
            Cover <output>{WORDS[people - 1]}</output>
          </span>
          <input
            type="range"
            min={1}
            max={6}
            value={people}
            style={{ "--at": `${((people - 1) / 5) * 100}%` } as CSSProperties}
            onChange={(event) => setPeople(Number(event.target.value))}
            aria-valuetext={`${people} ${people === 1 ? "person" : "people"}`}
          />
        </label>
      </div>
      <div className={s.cards} aria-live="polite">
        <div className={s.card}>
          <strong>£{MONTHLY[people - 1]}</strong>
          <Face bend={0.12 + (saved - 17) / 30} />
          <p>
            a month on the plan. That is £{plan} a year, {saved}% less than paying each time.
          </p>
        </div>
        <div className={s.card} data-plain>
          <strong>£{each.toLocaleString("en-GB")}</strong>
          <Face bend={-0.16} />
          <p>a year if you pay at the desk for the same visits.</p>
        </div>
      </div>
    </div>
  );
}
