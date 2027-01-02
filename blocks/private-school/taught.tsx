"use client";

import type { CSSProperties } from "react";
import { AgeSwitch, useAge } from "./age";
import { MARKS, SUBJECTS, YEAR } from "./data";
import s from "./private-school.module.css";

export function Taught() {
  const { age } = useAge();
  const marks = MARKS[age];
  return (
    <section className={s.taught} id="lessons" aria-labelledby="taught-title">
      <div className={s.inner}>
        <div className={s.taughtHead}>
          <h2 id="taught-title">Twenty-five hours a week</h2>
          <AgeSwitch legend="Age" />
        </div>
        <ul className={s.subjects}>
          {SUBJECTS[age].map(([name, hours]) => (
            <li key={name} style={{ "--hours": hours } as CSSProperties}>
              {name} <b>{hours}</b>
              <span className={s.hidden}> hours</span>
            </li>
          ))}
        </ul>
        <div className={s.marks}>
          <div>
            <h3>{marks.title}</h3>
            <p>{marks.text}</p>
          </div>
          <div className={s.slip}>
            <p>
              Report, {YEAR[age]}. {marks.subject}
            </p>
            <p className={s.mark}>{marks.mark}</p>
            <dl>
              {marks.lines.map(([what, text]) => (
                <div key={what}>
                  <dt>{what}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
