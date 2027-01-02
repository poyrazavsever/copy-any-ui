"use client";

import { type ReactNode, useState } from "react";
import { type Dish, dayDate, dayName, EVENINGS, pounds } from "./hostel";
import { useStay } from "./stay";
import s from "./town-hostel.module.css";

const RED = "#ee4b2b";
const LEAF = "#3c9a4a";
const SUN = "#ffc93f";
const TOAST = "#d9925a";
const CRUMB = "#ffe6bd";

/** Seven dinners seen from above, on a plate 100 across. */
const FOOD: Record<Dish, ReactNode> = {
  soup: (
    <>
      <circle r="31" fill={RED} />
      <path
        d="M-16-4q9-13 18-2t16-4"
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="-9" cy="13" r="3.500" fill={LEAF} />
      <circle cx="4" cy="17" r="3.500" fill={LEAF} />
      <circle cx="13" cy="8" r="3.500" fill={LEAF} />
    </>
  ),
  pierogi: (
    <>
      {[0, 72, 144, 216, 288].map((turn) => (
        <g key={turn} transform={`rotate(${turn}) translate(0 -20)`}>
          <path d="M-15 6a15 15 0 0 1 30 0z" fill={CRUMB} stroke={TOAST} strokeWidth="2.500" />
        </g>
      ))}
      <circle r="6" fill={LEAF} />
    </>
  ),
  toast: (
    <>
      <g transform="rotate(-12) translate(-9 -5)">
        <rect x="-18" y="-17" width="36" height="34" rx="7" fill={TOAST} />
        <rect x="-13.500" y="-12.500" width="27" height="25" rx="4" fill={CRUMB} />
      </g>
      <g transform="rotate(14) translate(12 8)">
        <rect x="-18" y="-17" width="36" height="34" rx="7" fill={TOAST} />
        <rect x="-13.500" y="-12.500" width="27" height="25" rx="4" fill={CRUMB} />
        <rect x="-5" y="-5" width="11" height="10" rx="2" fill={SUN} />
      </g>
    </>
  ),
  curry: (
    <>
      <circle r="32" fill="#f59a1f" />
      <path d="M0-32a32 32 0 0 1 0 64q-13-32 0-64z" fill="#f1ebff" />
      {[
        [-18, -12],
        [-10, 2],
        [-21, 8],
        [-11, 18],
        [-8, -20],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="4.500" fill={CRUMB} />
      ))}
      <path d="M8-6q10-10 16 0q-8 8-16 0z" fill={LEAF} />
    </>
  ),
  sandwich: (
    <>
      <path
        d="M-28 20V-24H16Z"
        fill={CRUMB}
        stroke={TOAST}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path d="M28-16V28H-16Z" fill={CRUMB} stroke={TOAST} strokeWidth="5" strokeLinejoin="round" />
      <path d="M22-22L-22 22" stroke={LEAF} strokeWidth="4" />
    </>
  ),
  pizza: (
    <>
      <circle r="36" fill={TOAST} />
      <circle r="30" fill={SUN} />
      {[
        [-13, -12],
        [10, -16],
        [16, 7],
        [-2, 16],
        [-18, 9],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="5.500" fill={RED} />
      ))}
      <path d="M-36 0H36M-18-31L18 31M18-31L-18 31" stroke="#fff" strokeWidth="2.500" />
    </>
  ),
  roast: (
    <>
      <path d="M-29 12q29-26 58 0q-10 20-29 20t-29-20z" fill={CRUMB} />
      <path
        d="M-22-6L-6-22M-8 0L10-20M8 4L25-10"
        stroke="#f0801f"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <circle cx="-8" cy="14" r="6" fill={RED} />
      <circle cx="10" cy="17" r="6" fill={LEAF} />
    </>
  ),
};

export function Week() {
  const { arrive, nights } = useStay();
  const [day, setDay] = useState(3);
  const evening = EVENINGS[day];
  const staying = (index: number) => index >= arrive && index < arrive + nights;
  const meals = EVENINGS.filter((_, index) => staying(index));
  const supper = meals.reduce((sum, item) => sum + item.price, 0);

  return (
    <section className={s.week} id="week" aria-labelledby="week-title">
      <h2 id="week-title">Who cooks this week</h2>
      <p className={s.weekLead}>
        Dinner is at 19:30. Put your name on the board by five and your money in the tin.
      </p>

      <fieldset className={s.cloth}>
        <legend>Evenings from 3 to 9 May</legend>
        {EVENINGS.map((item, index) => (
          <button
            key={item.cook}
            type="button"
            aria-pressed={index === day}
            onClick={() => setDay(index)}
          >
            <svg viewBox="-52 -52 104 104" aria-hidden="true">
              <circle r="50" fill="#fff" />
              <circle r="41" fill="none" stroke="#d9cdf9" strokeWidth="2" />
              {FOOD[item.dish]}
            </svg>
            <span>
              {dayName(index)} {dayDate(index)}
            </span>
          </button>
        ))}
      </fieldset>

      <div className={s.evening} aria-live="polite">
        <p className={s.cook} key={evening.cook}>
          {evening.line}
        </p>
        <dl>
          <div>
            <dt>In the tin</dt>
            <dd>{evening.price ? pounds(evening.price) : "Nothing"}</dd>
          </div>
          <div>
            <dt>On the plate</dt>
            <dd>{evening.detail}</dd>
          </div>
          <div>
            <dt>Afterwards</dt>
            <dd>{evening.after}</dd>
          </div>
        </dl>
        <p className={s.yours}>
          {meals.length === 1
            ? `You are here for one of these dinners. It costs ${pounds(supper)}.`
            : `You are here for ${meals.length} of these dinners. Eat at all of them for ${pounds(supper)}.`}
        </p>
      </div>
    </section>
  );
}
