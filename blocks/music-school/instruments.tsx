"use client";

import { type CSSProperties, useState } from "react";
import { Drawing, widthOf } from "./drawings";
import s from "./music-school.module.css";
import { instruments, sizeFor } from "./school";
import { useSchool } from "./state";

const OLDEST = 18;

export function Instruments() {
  const [age, setAge] = useState(7);
  const { setFilter } = useSchool();
  const ready = instruments.filter((i) => age >= i.from);
  return (
    <section className={s.instruments} id="instruments" aria-labelledby="instruments-title">
      <div className={s.ageRow}>
        <h2 id="instruments-title">
          How old are
          <br />
          the fingers?
        </h2>
        <div className={s.age}>
          <output htmlFor="age">
            <b>{age}</b>
            {age === OLDEST ? "or anything above" : "years old"}
          </output>
          <span className={s.slide} style={{ "--p": (age - 4) / (OLDEST - 4) } as CSSProperties}>
            <input
              id="age"
              type="range"
              min={4}
              max={OLDEST}
              value={age}
              aria-label="Age of the player"
              aria-valuetext={`${age}, ${ready.length ? `ready for ${ready.map((i) => i.name).join(", ")}` : "come and sing with us first"}`}
              onChange={(e) => setAge(Number(e.target.value))}
            />
            <i />
          </span>
        </div>
      </div>

      <ul className={s.lineup}>
        {instruments.map((i) => {
          const size = sizeFor(i.id, Math.max(age, i.from));
          const on = age >= i.from;
          return (
            <li key={i.id} data-id={i.id} data-early={on ? undefined : ""}>
              <div className={s.stand1}>
                <div
                  className={s.drawing}
                  style={{ "--mm": widthOf[i.id], "--size": size?.scale ?? 1 } as CSSProperties}
                >
                  <Drawing id={i.id} />
                </div>
              </div>
              <h3>{i.name}</h3>
              <p>{on ? (size?.label ?? `From ${i.from} years`) : `Wait until ${i.from}`}</p>
              <p>
                <b>£{i.hire}</b> a month to hire, {i.hireWhat}
              </p>
              {/* biome-ignore lint/a11y/useValidAnchor: it does go to the timetable, and sets its filter on the way */}
              <a href="#trial" onClick={() => setFilter(i.id)}>
                Try it<span className={s.srOnly}> ({i.name})</span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
