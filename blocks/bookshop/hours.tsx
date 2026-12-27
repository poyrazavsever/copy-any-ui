import type { CSSProperties } from "react";
import s from "./bookshop.module.css";

/** One lying book for each open day, as long as the day is. */
const WEEK = [
  { day: "Tuesday", from: 9.5, to: 18, cloth: "marigold", type: "ink" },
  { day: "Wednesday", from: 9.5, to: 18, cloth: "tomato", type: "white" },
  { day: "Thursday", from: 9.5, to: 21, cloth: "pink", type: "wine" },
  { day: "Friday", from: 9.5, to: 18, cloth: "mint", type: "bottle" },
  { day: "Saturday", from: 9, to: 18, cloth: "white", type: "ink" },
  { day: "Sunday", from: 11, to: 16, cloth: "lilac", type: "ink" },
];
const clock = (h: number) => `${Math.floor(h)}:${h % 1 ? "30" : "00"}`;

export function Hours() {
  return (
    <footer className={s.hours} id="hours">
      <div className={s.hoursText}>
        <h2>Come and lean on the shelves</h2>
        <address>
          6 Cooper's Stair
          <br />
          Ludlow, Shropshire
          <br />
          <a href="tel:+441632960285">01632 960 285</a>
          <br />
          <a href="mailto:hello@tallorder.example">hello@tallorder.example</a>
        </address>
      </div>
      <div className={s.week}>
        <ul>
          {WEEK.map(({ day, from, to, cloth, type }) => (
            <li
              key={day}
              style={
                {
                  "--from": (from - 9) / 12,
                  "--long": (to - from) / 12,
                  "--cloth": `var(--${cloth})`,
                  "--type": `var(--${type})`,
                } as CSSProperties
              }
            >
              <b>{day}</b>
              <span>
                {clock(from)} to {clock(to)}
              </span>
            </li>
          ))}
        </ul>
        <p>Shut on Mondays. We are reading.</p>
      </div>
      <p className={s.wordmark} aria-hidden="true">
        Tall Order
      </p>
    </footer>
  );
}
