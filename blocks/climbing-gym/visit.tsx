import type { CSSProperties } from "react";
import s from "./climbing-gym.module.css";
import { DAYS } from "./hours";

export function Visit() {
  return (
    <footer className={s.visit} id="hours">
      <h2>Seven days a week, five of them late</h2>
      <ul className={s.week}>
        {DAYS.map((day) => (
          <li key={day.name}>
            <h3>{day.short}</h3>
            <div style={{ "--from": day.open, "--to": day.close } as CSSProperties}>
              <span>{day.open}</span>
              <span className={s.hiddenText}>to</span>
              <span>{day.close}</span>
            </div>
          </li>
        ))}
      </ul>
      <div className={s.address}>
        <address>
          The Old Tram Shed
          <br />
          Tenter Row, Leeds
        </address>
        <p>
          On Tuesdays we open at two, because the new wall is still wet. Last way in is an hour
          before closing.
        </p>
        <p>
          <a href="mailto:hello@halfpad.example">hello@halfpad.example</a>
          <a href="tel:+441632960274">01632 960274</a>
        </p>
        <a href="#top">Back to the wall</a>
      </div>
    </footer>
  );
}
