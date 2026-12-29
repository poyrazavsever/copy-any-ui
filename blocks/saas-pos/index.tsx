import { Plus } from "lucide-react";
import { Golos_Text } from "next/font/google";
import type { CSSProperties } from "react";
import { Booking } from "./booking";
import { Closing } from "./closing";
import { Hardware } from "./hardware";
import { Kitchen } from "./kitchen";
import { Price } from "./price";
import { Printer } from "./printer";
import s from "./saas-pos.module.css";
import { DayProvider } from "./store";
import { Till } from "./till";

const golos = Golos_Text({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#0f3329",
  "--sec-muted": "#4b655c",
  "--sec-accent": "#ff7657",
  "--sec-accent-fg": "#0f3329",
  "--sec-tint": "#ffe4dc",
  "--sec-leaf": "#e4ede8",
  "--sec-line": "#c9d6d0",
  "--sec-edge": "#71897f",
  "--sec-deep-line": "#2f5649",
  "--sec-deep-muted": "#b5cbc2",
  "--sec-shade": "rgba(90, 24, 8, 0.28)",
  "--font-display": golos.style.fontFamily,
  "--font-body": golos.style.fontFamily,
} as CSSProperties;

const LINKS = [
  ["#kitchen", "Kitchen"],
  ["#closing", "Closing"],
  ["#hardware", "Hardware"],
  ["#price", "Price"],
];

const EVENING = [
  [
    "The week before",
    "You photograph the menu. We type it in, with prices, and send it back to check.",
  ],
  ["17:00", "Last guest out. The old till prints its last day."],
  ["17:20", "Tablet, printer and drawer are plugged in. One test receipt."],
  ["17:50", "You read the prices aloud, we compare. All of them."],
  ["18:20", "Everybody practises with play money: a split, a refund, a wrong button."],
  ["19:00", "Home. The old till stays under the counter for a week, just in case."],
  ["7:30", "First coffee. One of us stays on the phone with you until lunch."],
];

const QUESTIONS = [
  [
    "Am I tied in?",
    "No. You pay by the month and can stop at the end of any of them. Your figures leave with you as a spreadsheet.",
  ],
  [
    "Eating in or taking away, what about VAT?",
    "Every item can carry one rate for the table and another for the door. You or your accountant set them. We build tills, we do not give tax advice.",
  ],
  [
    "Somebody was charged twice. What now?",
    "Open the receipt by its number, tap Refund, enter the owner’s code. The refund stands in the day’s report with a name and a time.",
  ],
  [
    "Where do tips go?",
    "On a line of their own, apart from sales, for each day and each shift. How you share them is up to your team.",
  ],
  [
    "Can my Saturday helper see the takings?",
    "Only if you let them. Everybody has a four-digit code, and you choose who may see totals, refund or close.",
  ],
  [
    "Who picks up when it breaks?",
    "Siobhan, Rafiq or Linh, from 7:00 to 19:00, weekends too. There is no menu to press through.",
  ],
];

export default function SaasPosPage() {
  return (
    <DayProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            <svg viewBox="0 0 40 32" width="40" height="32" aria-hidden="true">
              <circle cx="16" cy="16" r="14" />
              <circle cx="16" cy="16" r="7.5" />
              <path d="M27 16h11" />
            </svg>
            Clatter
          </a>
          <nav aria-label="Page">
            {LINKS.map(([href, label]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </nav>
          <a className={s.headerCta} href="#start">
            Pick an evening
          </a>
        </header>

        <main>
          <section className={s.hero} aria-labelledby="hero-title">
            <div className={s.lead}>
              <h1 id="hero-title">Table six, two teas</h1>
              <p>
                Clatter is the till for small cafés. £29 a month, no cut of your sales. This one
                works, so ring something up.
              </p>
            </div>
            <Till />
            <Printer />
          </section>

          <Kitchen />
          <Closing />

          <section className={s.offline} id="offline" aria-labelledby="offline-title">
            <h2 id="offline-title">The internet stops. The queue does not.</h2>
            <div className={s.outage}>
              <div className={s.track}>
                <h3>Your till</h3>
                <i data-of="till" />
              </div>
              <div className={s.track}>
                <h3>The internet</h3>
                <i data-of="net" />
                <i data-of="back" />
              </div>
              <ol>
                <li>
                  <time>11:40</time> The router dies. The till says so in one quiet line and goes
                  on.
                </li>
                <li>
                  <time>12:15</time> It is back. Nine sales go up by themselves, in the right order.
                </li>
              </ol>
            </div>
            <dl>
              <div>
                <dt>Goes on</dt>
                <dd>
                  Ordering, splitting, cash, receipts and the kitchen screen. They talk over your
                  own wifi, not over ours.
                </dd>
              </div>
              <div>
                <dt>Waits</dt>
                <dd>Emails, the online copy and price changes made from home.</dd>
              </div>
              <div>
                <dt>Depends</dt>
                <dd>
                  Cards. Most readers need a connection, many have a SIM of their own. Ask your
                  provider what yours does.
                </dd>
              </div>
            </dl>
          </section>

          <Hardware />
          <Price />

          <section className={s.evening} id="evening" aria-labelledby="evening-title">
            <h2 id="evening-title">Closed at five, switched by seven</h2>
            <ol>
              {EVENING.map(([time, text]) => (
                <li key={time}>
                  <b>{time}</b>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
            <Booking />
          </section>

          <section className={s.questions} id="questions" aria-labelledby="questions-title">
            <h2 id="questions-title">Asked across the counter</h2>
            <div>
              {QUESTIONS.map(([q, a], i) => (
                <details key={q} open={i === 0}>
                  <summary>
                    {q}
                    <Plus size={24} aria-hidden="true" />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <p>Clatter, The Old Signal Box, Corrowby</p>
          <p>
            <a href="tel:+441632960346">01632 960346</a>
            <a href="mailto:hello@clatter.example">hello@clatter.example</a>
          </p>
        </footer>
      </div>
    </DayProvider>
  );
}
