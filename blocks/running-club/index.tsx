import { Archivo } from "next/font/google";
import type { CSSProperties } from "react";
import { Club } from "./club";
import s from "./running-club.module.css";
import { START } from "./town";
import { TownMap } from "./town-map";

const archivo = Archivo({ subsets: ["latin"], style: ["normal", "italic"], axes: ["wdth"] });

const theme = {
  "--sec-bg": "#f8f6fe",
  "--sec-fg": "#1b1a4a",
  "--sec-muted": "#57557f",
  "--sec-accent": "#ff7426",
  "--sec-accent-fg": "#1b1a4a",
  "--sec-land": "#ebe6f9",
  "--sec-park": "#dcd3f3",
  "--sec-river": "#b9c6f4",
  "--sec-street": "#ffffff",
  "--sec-line": "#cfc9e6",
  "--sec-on-night": "#cfcbf0",
  "--font-display": archivo.style.fontFamily,
  "--font-body": archivo.style.fontFamily,
} as CSSProperties;

const WEEK = [
  { day: "Mon" },
  {
    day: "Tue",
    time: "6:30 pm",
    name: "Three routes",
    text: "The one everybody comes to. Tea at the boathouse after.",
  },
  { day: "Wed" },
  {
    day: "Thu",
    time: "7:00 pm",
    name: "Short and fast",
    text: "Forty minutes round the cricket field. All paces share the same grass.",
  },
  { day: "Fri" },
  {
    day: "Sat",
    time: "8:30 am",
    name: "The long one",
    text: "Out along the river for 14 to 20 km, slow enough to talk.",
  },
  { day: "Sun" },
];

const FIRST = [
  [
    "Am I fit enough?",
    "If you can jog for half an hour with a few walks in between, yes. The easy group stops at every bridge.",
  ],
  [
    "Will I be left behind?",
    "No. One of us always runs at the back, with a phone and a spare light.",
  ],
  [
    "Do I need to sign up?",
    "A first name is enough, so that we count right on the way out and on the way home.",
  ],
  [
    "What if it rains?",
    "We run. We only stay in for ice and for thunder, and then we write to you by five.",
  ],
];

/* Month as a number, so the year can be drawn to scale. */
const RACES = [
  { at: 1.72, date: "21 Feb", name: "Mud Sunday", km: "8 km" },
  { at: 3.3, date: "10 Apr", name: "Spring ten", km: "10 km" },
  { at: 5.6, date: "19 Jun", name: "Longest evening", km: "5 km" },
  { at: 8.6, date: "19 Sep", name: "Osk half", km: "21.1 km" },
  { at: 10, date: "31 Oct", name: "Larkfield Hill", km: "6 km" },
];

export default function RunningClubPage() {
  return (
    <div className={s.root} style={theme}>
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Half Past Six
        </a>
        <nav aria-label="Main">
          <a href="#week">The week</a>
          <a href="#first">First time</a>
          <a href="#cost">Cost</a>
          <a href="#meet">Where</a>
        </nav>
        <a className={s.headerJoin} href="#join">
          Join on Tuesday
        </a>
      </header>

      <main>
        <Club />

        <section className={s.week} id="week" aria-labelledby="week-title">
          <h2 id="week-title">Three times a week, come to one</h2>
          <ol>
            {WEEK.map((d) => (
              <li key={d.day} data-run={d.time ? "" : undefined}>
                <span>{d.day}</span>
                {d.time && (
                  <>
                    <strong>{d.time}</strong>
                    <b>{d.name}</b>
                    <p>{d.text}</p>
                  </>
                )}
              </li>
            ))}
          </ol>
        </section>

        <section className={s.first} id="first" aria-labelledby="first-title">
          <h2 id="first-title">First time with us</h2>
          <dl>
            {FIRST.map(([q, a]) => (
              <div key={q}>
                <dt>{q}</dt>
                <dd>{a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={s.races} aria-labelledby="races-title">
          <h2 id="races-title">Five races in 2027</h2>
          <p>
            Nobody has to. Those who do share cars, and the rest of us stand at the corner and
            shout.
          </p>
          <ol>
            {RACES.map((r) => (
              <li key={r.name} style={{ "--at": r.at / 12 } as CSSProperties}>
                <i aria-hidden="true" />
                <span>{r.date}</span>
                <b>{r.name}</b>
                <em>{r.km}</em>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.cost} id="cost" aria-labelledby="cost-title">
          <h2 id="cost-title">£30 a year</h2>
          <div>
            <p>
              That is £2.50 a month. It pays for the boathouse, the lights, the tea and the
              insurance. Under 18s and students pay half, £15.
            </p>
            <p>
              Your first three Tuesdays cost nothing. Nobody will ask you to decide before that.
            </p>
          </div>
        </section>

        <section className={s.kit} aria-labelledby="kit-title">
          <h2 id="kit-title">What to bring</h2>
          <ul>
            <li>Running shoes that are already yours</li>
            <li>A small light, from October to March</li>
            <li>Something bright on top</li>
            <li>A dry shirt for after, it stays in the boathouse</li>
            <li>No watch needed, somebody always has one</li>
          </ul>
        </section>

        <section className={s.meet} id="meet" aria-labelledby="meet-title">
          <svg
            viewBox={`${START[0] - 250} ${START[1] - 150} 500 300`}
            preserveAspectRatio="xMidYMid slice"
            role="img"
            aria-label="Map: the boathouse stands on the west bank, just above the lower bridge"
          >
            <TownMap />
            <circle className={s.pin} cx={START[0]} cy={START[1]} r={13} />
          </svg>
          <div>
            <h2 id="meet-title">Under the clock at the boathouse</h2>
            <address>
              Osk Boathouse, Weir Path
              <br />
              Oskerley
            </address>
            <p>
              Bus 4 stops at the lower bridge. Bikes go inside, bags too. We leave at half past six
              and not at six thirty-one.
            </p>
            <p>
              <a href="mailto:hello@halfpastsix.example">hello@halfpastsix.example</a>
            </p>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <p>Half Past Six, the running club of Oskerley</p>
        <a href="#join">Put your name down</a>
      </footer>
    </div>
  );
}
