import { Radio_Canada_Big } from "next/font/google";
import type { CSSProperties } from "react";
import { Book } from "./book";
import { clock } from "./data";
import { Hero } from "./hero";
import { Price } from "./price";
import { Reminders } from "./reminders";
import { Rules } from "./rules";
import s from "./saas-appointments.module.css";
import { Start } from "./start";

const sans = Radio_Canada_Big({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#0a3a40",
  "--sec-muted": "#46676b",
  "--sec-accent": "#0b484e",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-muted": "#bcd6d6",
  "--sec-accent-line": "#2a6268",
  "--sec-block": "#ffb380",
  "--sec-block-hover": "#ffc49c",
  "--sec-soft": "#e7f0ef",
  "--sec-line": "#c9d9d9",
  "--sec-alert": "#a8321a",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

const LINKS = [
  ["#booking", "Booking"],
  ["#reminders", "Reminders"],
  ["#rules", "Rules"],
  ["#move", "Moving"],
  ["#price", "Price"],
];

const AFTERNOON = [
  {
    at: 780,
    len: 45,
    what: "Photograph the diary",
    how: "The next eight weeks, page by page, with your phone.",
  },
  {
    at: 825,
    len: 75,
    what: "We type it in",
    how: "Names, times and services. Have lunch, or cut some hair. What we cannot read comes back to you as a short list.",
  },
  {
    at: 900,
    len: 30,
    what: "You read the short list",
    how: "Usually a surname and a coffee stain.",
  },
  {
    at: 930,
    len: 45,
    what: "Lengths, prices, rules",
    how: "How long a cut takes, what it costs, who does it.",
  },
  {
    at: 975,
    len: 45,
    what: "The link goes up",
    how: "On your profile, your voicemail and a sign for the door, ready to print.",
  },
];

const QUESTIONS = [
  [
    "What if two people want the same gap?",
    "They cannot collide. Gapling asks one person at a time and waits 20 minutes for the answer, or as long as you set. Then it asks the next.",
  ],
  [
    "Do my customers need an app?",
    "No. They get a link and a text message. Those without a smartphone can ring you, and you write them in yourself.",
  ],
  [
    "Is it right for a clinic?",
    "For the diary, yes: rooms, lengths and reminders work the same way, and our texts never name the treatment. Medical notes do not belong in Gapling. Keep them in your patient system.",
  ],
  [
    "Who sees my customer list?",
    "You and the people you invite. We do not sell it, and we do not write to your customers for ourselves.",
  ],
  [
    "Can I leave again?",
    "Any month. You download the diary and the customer list as a spreadsheet, and we delete our copy after 30 days.",
  ],
];

export default function SaasAppointmentsPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <header className={s.header}>
        <a className={s.brand} href="#top">
          <svg viewBox="0 0 26 28" width="26" height="28" aria-hidden="true">
            <rect width="18" height="8" rx="2" fill="var(--sec-accent-fg)" />
            <rect x="8" y="10" width="18" height="8" rx="2" fill="var(--sec-block)" />
            <rect y="20" width="18" height="8" rx="2" fill="var(--sec-accent-fg)" />
          </svg>
          Gapling
        </a>
        <nav aria-label="Page">
          {LINKS.map(([href, text]) => (
            <a key={href} href={href}>
              {text}
            </a>
          ))}
        </nav>
        <a className={s.headStart} href="#start">
          Start free
        </a>
      </header>

      <main>
        <Hero />
        <Book />
        <Reminders />
        <Rules />

        <section className={s.move} id="move" aria-labelledby="move-title">
          <div className={s.moveText}>
            <h2 id="move-title">Off paper by five o’clock</h2>
            <p>
              Pick a quiet afternoon. This is the whole move, drawn to length. Keep the paper diary
              under the counter for a week. Nobody will say anything.
            </p>
          </div>
          <ol>
            {AFTERNOON.map((x) => (
              <li key={x.at} style={{ "--len": x.len } as CSSProperties}>
                <span>{clock(x.at)}</span>
                <div>
                  <h3>{x.what}</h3>
                  <p>{x.how}</p>
                </div>
              </li>
            ))}
            <li className={s.five}>
              <span>17:00</span>
              <b>Done</b>
            </li>
          </ol>
        </section>

        <Price />

        <section className={s.questions} aria-labelledby="questions-title">
          <h2 id="questions-title">Good questions</h2>
          <dl>
            {QUESTIONS.map(([q, a]) => (
              <div key={q}>
                <dt>{q}</dt>
                <dd>{a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <Start />
      </main>

      <footer className={s.footer}>
        <p>Gapling, 4 Heron Steps, Averley Cross</p>
        <p>
          <a href="mailto:hello@gapling.example">hello@gapling.example</a>
          <a href="tel:+441632960317">01632 960317</a>
        </p>
      </footer>
    </div>
  );
}
