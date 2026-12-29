"use client";

import { useState } from "react";
import s from "./record-store.module.css";
import { estimate, type GradeKey, gradeOf, grades, type Kind, kinds } from "./shop";

/** Marks are added from the top of this list as the grade gets worse. */
const marks = [
  { d: "M262 92c26 14 44 34 54 58", w: 1 },
  { d: "M96 128c10-20 22-32 38-44", w: 1 },
  { d: "M284 270c-12 18-26 30-44 40", w: 1.2 },
  { d: "M70 236c28 10 52 12 84 8", w: 1.6 },
  { d: "M236 60c-6 30-4 52 6 80", w: 1.6 },
  { d: "M112 306c16-22 34-40 60-54", w: 1.8 },
  { d: "M330 214c-34 4-60 0-92-16", w: 2.2 },
  { d: "M60 180l104-10", w: 2.4 },
  { d: "M190 350c4-34 0-58-10-92", w: 2.4 },
  { d: "M318 110 232 176", w: 3 },
  { d: "M88 282l92-60", w: 3 },
];
const shown: Record<GradeKey, number> = { NM: 0, "VG+": 2, VG: 4, "G+": 7, G: 11, P: 11 };

export function Sell() {
  const [grade, setGrade] = useState<GradeKey>("VG+");
  const [kind, setKind] = useState<Kind>("wanted");
  const [count, setCount] = useState(20);
  const now = gradeOf(grade);
  const offer = estimate(count, kind, grade);

  return (
    <section className={s.sell} id="sell" aria-labelledby="rs-sell">
      <svg className={s.disc} viewBox="0 0 400 400" aria-hidden="true">
        <circle cx="200" cy="200" r="196" fill="#14173a" />
        <g fill="#2b3060">
          <path d="M200 200 96 34A196 196 0 0 1 146 12z" />
          <path d="M200 200l104 166a196 196 0 0 1-50 22z" />
        </g>
        <g fill="none" stroke="#3a4078" strokeWidth="1.2">
          <circle cx="200" cy="200" r="174" />
          <circle cx="200" cy="200" r="142" />
          <circle cx="200" cy="200" r="112" />
          <circle cx="200" cy="200" r="84" />
        </g>
        <g fill="none" stroke="#f3f4f1" strokeLinecap="round">
          {marks.map((m, i) => (
            <path
              key={m.d}
              className={s.mark}
              data-on={i < shown[grade]}
              d={m.d}
              strokeWidth={m.w}
            />
          ))}
        </g>
        <path
          className={s.mark}
          data-on={grade === "P"}
          d="M200 200 330 53A196 196 0 0 1 392 160z"
          fill="#2027d8"
        />
        <circle cx="200" cy="200" r="66" fill="#ff5c1a" />
        <circle cx="200" cy="200" r="7" fill="#2027d8" />
      </svg>

      <div className={s.sellText}>
        <h2 id="rs-sell">Sell us yours</h2>
        <fieldset className={s.scale}>
          <legend>Tilt it under a lamp. What do you see?</legend>
          <div>
            {grades.map((g) => (
              <label key={g.key}>
                <input
                  type="radio"
                  name="grade"
                  checked={g.key === grade}
                  onChange={() => setGrade(g.key)}
                  aria-label={`${g.key}, ${g.name}`}
                />
                <span>{g.key}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={s.meaning} aria-live="polite">
          <h3>{now.name}</h3>
          <p>{now.long}</p>
        </div>

        <fieldset className={s.kinds}>
          <legend>Mostly what kind?</legend>
          <div>
            {kinds.map((k) => (
              <label key={k.key}>
                <input
                  type="radio"
                  name="kind"
                  checked={k.key === kind}
                  onChange={() => setKind(k.key)}
                />
                <span>
                  <b>{k.name}</b>
                  {k.hint}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className={s.count}>
          <span>
            How many? <b>{count}</b>
          </span>
          <input
            type="range"
            min={1}
            max={200}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
          />
        </label>

        <div className={s.offer}>
          <p aria-live="polite">
            {offer.high === 0 ? (
              <b>£0</b>
            ) : (
              <>
                <b>
                  £{offer.low} to £{offer.high}
                </b>
                <span>
                  in cash, or £{offer.creditLow} to £{offer.creditHigh} to spend here
                </span>
              </>
            )}
          </p>
          <p>
            We pay half of what we will ask for them. This is an estimate, the offer comes when we
            have seen them. Bring them Tuesday to Thursday. More than 100? We come to you.
          </p>
        </div>
      </div>
    </section>
  );
}
