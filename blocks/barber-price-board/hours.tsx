"use client";

import { useEffect, useState } from "react";
import s from "./barber-price-board.module.css";
import { clock, DAYS } from "./diary";

const WEEK = [
  { name: "Monday", weekday: 1, hours: "Closed" },
  ...DAYS.map((d) => ({
    name: d.name,
    weekday: d.weekday,
    hours: `${clock(d.open)} to ${clock(d.close)}`,
  })),
  { name: "Sunday", weekday: 0, hours: "Closed" },
];

export function Hours() {
  const [today, setToday] = useState<number | null>(null);
  useEffect(() => setToday(new Date().getDay()), []);

  return (
    <table className={s.week}>
      <caption className={s.hidden}>Opening hours</caption>
      <tbody>
        {WEEK.map((d) => (
          <tr key={d.name} data-today={d.weekday === today || undefined}>
            <th scope="row">
              {d.name}
              {d.weekday === today && <small>today</small>}
            </th>
            <td>{d.hours}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
