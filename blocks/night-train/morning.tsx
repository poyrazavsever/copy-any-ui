import { clock, end, start, stops } from "./journey";
import { Moth } from "./moth";
import s from "./night-train.module.css";

const bring = ["Thick socks", "A book you meant to finish", "Swimming things"];
const leave = ["Your pillow", "A towel", "The alarm clock"];
const small = [
  ["Bicycles", "Six hooks in the last car, €10 each. Say so when you book."],
  ["Dogs", "Welcome in rooms with one or two berths, and they travel free."],
  ["Being woken", `We knock at ${clock(end.at - 0.5)}, or whenever you ask us to.`],
  ["Changing the date", "Free until noon on the day the train leaves."],
];

export function Bring() {
  return (
    <section className={s.bring} aria-labelledby="bring-title">
      <h2 id="bring-title">Pack for the beach, not for the night</h2>
      <div className={s.lists}>
        <div>
          <h3>Bring</h3>
          <ul>
            {bring.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>We have it</h3>
          <ul>
            {leave.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </div>
      <dl>
        {small.map(([a, b]) => (
          <div key={a}>
            <dt>{a}</dt>
            <dd>{b}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Morning() {
  return (
    <footer className={s.morning}>
      <svg viewBox="0 0 1440 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <circle cx="1040" cy="418" r="124" className={s.sun} />
        <rect y="420" width="1440" height="280" className={s.sea} />
        {[
          [1040, 430, 256],
          [1026, 445, 176],
          [1060, 463, 214],
          [1034, 484, 126],
          [1052, 508, 150],
          [1036, 536, 76],
        ].map(([cx, cy, w]) => (
          <rect
            key={cy}
            x={cx - w / 2}
            y={cy}
            width={w}
            height="5"
            rx="2.5"
            className={s.glitter}
          />
        ))}
      </svg>
      <p className={s.greeting}>Good morning, {end.name}</p>
      <div className={s.foot}>
        <p className={s.brand}>
          <Moth />
          The Moth
        </p>
        <p>
          {start.name} {clock(start.at)}, {end.name} {clock(end.at)}
          <br />
          {stops.length - 2} stops on the way
        </p>
        <p>
          <a href="tel:+441632960140">01632 960140</a>
          <br />
          <a href="mailto:beds@themoth.example">beds@themoth.example</a>
        </p>
        <a href="#top">Back to the window</a>
      </div>
    </footer>
  );
}
