"use client";

import { type CSSProperties, useEffect, useState } from "react";
import s from "./grocer-corner.module.css";

/** Opening hour as a number; every day ends at 24. `day` follows Date.getDay(). */
const DAYS = [
  { day: 1, name: "Monday", from: 6.5 },
  { day: 2, name: "Tuesday", from: 6.5 },
  { day: 3, name: "Wednesday", from: 6.5 },
  { day: 4, name: "Thursday", from: 6.5 },
  { day: 5, name: "Friday", from: 6.5 },
  { day: 6, name: "Saturday", from: 7 },
  { day: 0, name: "Sunday", from: 8 },
];

const clock = (hour: number) => `${Math.floor(hour)}:${hour % 1 ? "30" : "00"}`;

export function Hours() {
  const [today, setToday] = useState<number>();
  useEffect(() => setToday(new Date().getDay()), []);

  return (
    <section className={s.hours} id="hours" aria-labelledby="hours-title" data-behind>
      <div className={s.hoursText}>
        <h2 id="hours-title">The light stays on</h2>
        <p>
          Deliveries go out from 9:00. The last one leaves at 23:40, so it reaches you before we
          pull the shutter down.
        </p>
        <p>On 25 December we open from 10:00 to 16:00 and do not deliver.</p>
      </div>
      <table className={s.week}>
        <caption className={s.hidden}>Opening hours</caption>
        <thead className={s.hidden}>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Open</th>
          </tr>
        </thead>
        <tbody>
          {DAYS.map(({ day, name, from }) => (
            <tr key={day} data-today={day === today}>
              <th scope="row">
                {name}
                {day === today && <span className={s.hidden}>, today</span>}
              </th>
              <td>
                <span className={s.stretch} style={{ "--from": (from - 6) / 18 } as CSSProperties}>
                  <span>{clock(from)}</span>
                  <span>midnight</span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
