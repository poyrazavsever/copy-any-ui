"use client";

import { type ReactNode, useRef } from "react";
import { places, pounds, WEEK_PRICE, WEEKDAYS, WEEKS } from "./school";
import { Jump, useAwake, useSchool } from "./state";
import s from "./swim-school.module.css";
import { Swimmer, Wave } from "./swimmers";

/** The orange cap everybody wears, with the number of the level found above. */
export function Cap() {
  const { level } = useSchool();
  return (
    <svg className={s.cap} viewBox="0 0 560 400" aria-hidden="true">
      <path
        d="M24 372C10 160 128 20 292 20C446 20 548 138 540 296C538 322 520 334 494 336C340 342 190 352 60 392C38 398 26 390 24 372Z"
        fill="#ff7426"
      />
      <path
        d="M24 372C10 160 128 20 292 20C180 60 110 190 118 374C98 380 78 386 60 392C38 398 26 390 24 372Z"
        fill="#e95a0c"
      />
      <path
        d="M400 72C446 100 474 142 484 190"
        fill="none"
        stroke="#ffb183"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <text key={level ?? 1} x="318" y="272" textAnchor="middle" className={s.capNumber}>
        {level ?? 1}
      </text>
    </svg>
  );
}

/** Evening water with one adult floating on it. */
export function Evening({ children }: { children: ReactNode }) {
  const scene = useRef<HTMLDivElement>(null);
  const awake = useAwake(scene);
  return (
    <>
      {children}
      <div className={s.evening} ref={scene} data-run={awake}>
        <svg viewBox="0 0 1440 250" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
          <g transform="translate(0 48)" fill="#a9eaf0">
            <g className={s.waveBack}>
              <Wave width={1440} depth={300} high={12} />
            </g>
          </g>
          <g transform="translate(0 78)" fill="#35c4d6">
            <g className={s.waveFront}>
              <Wave width={1440} depth={300} high={9} />
            </g>
          </g>
          <g transform="translate(720 82) scale(1.7)">
            <Swimmer level={2} />
          </g>
          <g transform="translate(0 78)" fill="#35c4d6" opacity="0.2">
            <g className={s.waveFront}>
              <Wave width={1440} depth={300} high={9} />
            </g>
          </g>
        </svg>
      </div>
    </>
  );
}

export function AskMe() {
  const { setWho, setStep, setLevel } = useSchool();
  return (
    <Jump
      className={s.button}
      to="#find"
      onJump={() => {
        setWho("me");
        setLevel(null);
        setStep(0);
      }}
    >
      Find my group
    </Jump>
  );
}

export function Weeks() {
  const { setChoice } = useSchool();
  return (
    <ul className={s.weeks}>
      {WEEKS.map((week) => (
        <li key={week.id}>
          <h3>{week.name}</h3>
          <ol aria-label={`${week.days[0]} to ${week.days[4]} ${week.month}`}>
            {week.days.map((date, i) => (
              <li key={date}>
                <span>{WEEKDAYS[i]}</span>
                <b>{date}</b>
              </li>
            ))}
          </ol>
          <p>
            {week.month}, {week.time}
            <br />
            {week.levels}, {places(week.free)} left
          </p>
          <Jump className={s.button} to="#book" onJump={() => setChoice(week.id)}>
            Book for {pounds(WEEK_PRICE)}
            <span className={s.hidden}>, {week.name}</span>
          </Jump>
        </li>
      ))}
    </ul>
  );
}
