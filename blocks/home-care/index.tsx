import { Lexend } from "next/font/google";
import type { CSSProperties } from "react";
import { NIGHT, WEEKDAY, WEEKEND } from "./care";
import { Day } from "./day";
import s from "./home-care.module.css";
import { Planner } from "./planner";

const lexend = Lexend({ subsets: ["latin"], weight: ["300", "400", "500", "600"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#14284f",
  "--sec-muted": "#4b5c7d",
  "--sec-accent": "#ff8a73",
  "--sec-accent-fg": "#14284f",
  "--sec-pale": "#e3eefa",
  "--sec-line": "#c4d3e6",
  "--font-display": lexend.style.fontFamily,
  "--font-body": lexend.style.fontFamily,
} as CSSProperties;

const TEAM = [
  {
    initials: "FH",
    name: "Farida Haddad",
    days: "Monday to Wednesday",
    text: "Trained in safe lifting, kitchen hygiene and first aid. Sings while she cooks, tell her if you mind.",
  },
  {
    initials: "MO",
    name: "Mikkel Ostberg",
    days: "Thursday and Friday",
    text: "Trained in safe lifting, first aid and support with memory loss. Plays rummy to win.",
  },
  {
    initials: "JT",
    name: "Josephine Tano",
    days: "Saturday and Sunday",
    text: "Trained in safe lifting, first aid and personal care. Was a hotel cook for twelve years.",
  },
];

const STEPS = [
  [
    "Day one",
    "Odalys comes for tea, with no papers to sign. We talk about mornings, habits and what should stay as it is.",
  ],
  ["Day two", "You get the plan in writing, with the price of every week. Change what you want."],
  [
    "Day four",
    "The first morning. Odalys comes along, so that nobody opens the door to a stranger alone.",
  ],
  [
    "Day seven",
    "We ring your parent and we ring you, separately. Then we put right what did not fit.",
  ],
];

const NOT = [
  [
    "We are not nurses.",
    "Injections, wounds and changes to medicines belong to the district nurse or the doctor.",
  ],
  ["We never touch bank cards.", "Shopping is paid from an envelope, with every receipt in it."],
  ["We do not answer emergencies.", "If somebody is in danger, ring 999 first and us second."],
  ["We do not tie you down.", "You can stop from one week to the next."],
];

const QUESTIONS = [
  [
    "What if my mother does not want anybody?",
    "That is common. We often start with one hour of company a week and no help at all, and leave it there for as long as it takes.",
  ],
  [
    "Can we swap a day?",
    "Yes, until six in the evening before. Later than that, the visit is charged.",
  ],
  [
    "Does the council pay for some of it?",
    "Perhaps. Your council can carry out a care needs assessment free of charge. We can tell you whom to ask, but not what they will decide.",
  ],
  [
    "Who has the key?",
    "A key safe by the door, with a code that only your three people and you know.",
  ],
];

export default function HomeCarePage() {
  return (
    <div className={s.root} style={theme}>
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Kettleside
        </a>
        <nav aria-label="Main">
          <a href="#people">Our people</a>
          <a href="#first">First week</a>
          <a href="#prices">Prices</a>
        </nav>
        <a className={s.ring} href="tel:01632960846">
          <span>Ring us </span>01632 960846
        </a>
      </header>

      <main>
        <section className={s.hero} id="top">
          <div className={s.heroText}>
            <h1>Someone comes at eight</h1>
            <p>
              Help at home in Nettlebourne, for a parent who would rather stay there. One ordinary
              Tuesday looks like this.
            </p>
            <a className={s.button} href="#plan">
              Plan a week
            </a>
          </div>
          <Day />
        </section>

        <Planner />

        <section className={s.people} id="people" aria-labelledby="people-title">
          <h2 id="people-title">The same three people, every week</h2>
          <p className={s.lead}>
            Each has fixed days, so you know on Sunday who rings the bell on Thursday. When one is
            ill or away, one of the other two comes, and we ring you before.
          </p>
          <ul>
            {TEAM.map((t) => (
              <li key={t.initials}>
                <span aria-hidden="true">{t.initials}</span>
                <b>{t.days}</b>
                <h3>{t.name}</h3>
                <p>{t.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={s.first} id="first" aria-labelledby="first-title">
          <h2 id="first-title">The first week, step by step</h2>
          <ol>
            {STEPS.map(([day, text]) => (
              <li key={day}>
                <b>{day}</b>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.not} aria-labelledby="not-title">
          <h2 id="not-title">What we do not do</h2>
          <dl>
            {NOT.map(([a, b]) => (
              <div key={a}>
                <dt>{a}</dt>
                <dd>{b}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={s.prices} id="prices" aria-labelledby="prices-title">
          <h2 id="prices-title">Three prices, nothing on top</h2>
          <dl>
            <div>
              <dt>Monday to Friday</dt>
              <dd>
                £{WEEKDAY} <span>an hour</span>
              </dd>
            </div>
            <div>
              <dt>Saturday and Sunday</dt>
              <dd>
                £{WEEKEND} <span>an hour</span>
              </dd>
            </div>
            <div>
              <dt>A night, 22:00 to 7:00</dt>
              <dd>
                £{NIGHT} <span>a night</span>
              </dd>
            </div>
          </dl>
          <p>
            Travel is included. Visits run from 30 minutes and are counted in quarters of an hour.
            You pay at the end of the month, for the visits that took place.
          </p>
        </section>

        <section className={s.questions} aria-labelledby="questions-title">
          <h2 id="questions-title">What families ask first</h2>
          <div>
            {QUESTIONS.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={s.call} aria-labelledby="call-title">
          <h2 id="call-title">Or just ring. Odalys picks up.</h2>
          <a href="tel:01632960846">01632 960846</a>
          <p>Every day from 8:00 to 18:00. No menu, no music.</p>
        </section>
      </main>

      <footer className={s.footer}>
        <p>Kettleside, care at home. 22 Orchard Rise, Nettlebourne</p>
        <a href="mailto:odalys@kettleside.example">odalys@kettleside.example</a>
      </footer>
    </div>
  );
}
