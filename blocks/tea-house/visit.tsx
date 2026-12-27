import type { CSSProperties } from "react";
import { hours } from "./shop";
import s from "./tea-house.module.css";

const [FIRST, LAST] = [8, 20];
const part = (h: number) => (h - FIRST) / (LAST - FIRST);

/** Every day is a cup: pale when we open, dark when we close. */
export function Visit() {
  return (
    <footer className={s.visit} id="visit">
      <h2>The kettle goes on at eight, later at weekends</h2>
      <ul className={s.week}>
        {hours.map((h) => (
          <li key={h.day}>
            <span>{h.day}</span>
            {h.to ? (
              <>
                <i
                  style={
                    {
                      "--from": part(h.from),
                      "--to": part(h.to),
                      "--span": part(h.to) - part(h.from),
                    } as CSSProperties
                  }
                  aria-hidden="true"
                />
                <b>
                  {h.from}:00 to {h.to}:00
                </b>
              </>
            ) : (
              <>
                <em>We descale</em>
                <b>Closed</b>
              </>
            )}
          </li>
        ))}
      </ul>
      <div className={s.address}>
        <p>
          3 Cooper’s Yard
          <br />
          Bath
        </p>
        <p>
          Last pour half an hour
          <br />
          before we close
        </p>
        <p>
          <a href="mailto:hello@halfpast.example">hello@halfpast.example</a>
          <br />
          <a href="tel:+441632960271">01632 960271</a>
        </p>
        <a href="#top" className={s.brand}>
          Halfpast
        </a>
      </div>
    </footer>
  );
}
