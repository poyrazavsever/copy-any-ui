"use client";

import { AgeSwitch, useAge } from "./age";
import { CLUBS } from "./data";
import s from "./private-school.module.css";

export function Clubs() {
  const { age } = useAge();
  return (
    <section className={s.clubs} id="clubs" aria-labelledby="clubs-title">
      <div className={s.inner}>
        <div className={s.clubsHead}>
          <h2 id="clubs-title">Stay until four</h2>
          <p>
            Clubs run from 15:05 to 16:00 and are part of the fee. White ones are open at {age}.
          </p>
          <AgeSwitch legend="Age" />
        </div>
        <div className={s.week}>
          {CLUBS.map((d) => (
            <div key={d.day}>
              <h3>{d.day}</h3>
              <ul>
                {d.clubs.map((c) => {
                  const fits = age >= c.from && age <= c.to;
                  return (
                    <li key={c.name} data-fits={fits}>
                      <b>{c.name}</b>
                      <span>
                        {c.from} to {c.to}, {c.where}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
