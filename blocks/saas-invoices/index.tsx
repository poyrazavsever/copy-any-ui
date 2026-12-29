import { Instrument_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Hero } from "./hero";
import { LatePayers } from "./late";
import { Matching } from "./matching";
import { Plans } from "./plans";
import s from "./saas-invoices.module.css";

const sans = Instrument_Sans({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#15235c",
  "--sec-muted": "#525d88",
  "--sec-accent": "#12cf8a",
  "--sec-accent-fg": "#0e1a49",
  "--sec-soft": "#f3f4f7",
  "--sec-line": "#d9dde8",
  "--sec-edge": "#8b95b8",
  "--sec-pale": "#c3cae0",
  "--sec-alert": "#b3261e",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

/** Invoice 0039, from Monday 8 to Tuesday 23 February 2027. */
const STRIP = Array.from({ length: 16 }, (_, i) => ({
  date: 8 + i,
  letter: "MTWTFSS"[i % 7],
  weekend: i % 7 > 4,
}));

const STEPS = [
  {
    key: "sent",
    title: "Sent",
    date: 8,
    when: "Mon 8 Feb, 16:10",
    text: "Pell & Daughter get an email with a link and a PDF. No account to make.",
  },
  {
    key: "opened",
    title: "Opened",
    date: 9,
    when: "Tue 9 Feb, 8:47",
    text: "They opened the link. Now you know it arrived and need not ask.",
  },
  {
    key: "reminder",
    title: "Reminder",
    date: 19,
    when: "Fri 19 Feb, 9:00",
    text: "One polite line, three days before the due date. You wrote it once.",
  },
  {
    key: "paid",
    title: "Paid",
    date: 23,
    when: "Tue 23 Feb, 11:32",
    text: "£150.00 lands in your bank and the reminders stop by themselves.",
  },
];

const QUESTIONS = [
  [
    "Do my clients need an account?",
    "No. They get an email, open the invoice and pay by bank transfer as they always do.",
  ],
  [
    "Does the money pass through you?",
    "No. It goes straight to your bank account. With bank matching on, we can read incoming payments and nothing else.",
  ],
  [
    "Do you sort out my VAT?",
    "We add the rate you choose and show it on the invoice. We do not file returns. Your accountant can tell you which rate applies.",
  ],
  [
    "What if I need a sixth invoice on Free?",
    "It waits as a draft until the first of next month, or until you move to Solo.",
  ],
  ["Can I leave?", "Any day. Take every invoice with you as a PDF and the whole list as a CSV."],
];

const LINKS = [
  ["#after", "After sending"],
  ["#late", "Late payers"],
  ["#matching", "Bank matching"],
  ["#prices", "Prices"],
];

function Mark() {
  return (
    <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
      <path d="M4 3h20v7.3H4z" fill="currentColor" opacity="0.45" />
      <path d="M4 10.3h20L20 17.7H0z" fill="currentColor" />
      <path d="M0 17.7h20l4 7.3H4z" fill="currentColor" opacity="0.45" />
    </svg>
  );
}

export default function SaasInvoicesPage() {
  return (
    <div className={s.root} style={theme}>
      <header className={s.header}>
        <a className={s.brand} href="#top">
          <Mark />
          Foldwell
        </a>
        <nav aria-label="Page">
          {LINKS.map(([href, text]) => (
            <a key={href} href={href}>
              {text}
            </a>
          ))}
        </nav>
        <a className={s.start} href="#start">
          Start free
        </a>
      </header>

      <main>
        <Hero />

        <section className={s.after} id="after" aria-labelledby="after-title">
          <h2 id="after-title">You press Send once. This is the fortnight after.</h2>
          <div className={s.fortnight}>
            <div className={s.days} aria-hidden="true">
              {STRIP.map((d) => (
                <span
                  key={d.date}
                  data-weekend={d.weekend || undefined}
                  data-step={STEPS.find((x) => x.date === d.date)?.key}
                >
                  <i>{d.letter}</i>
                  {d.date}
                </span>
              ))}
            </div>
            <ol>
              {STEPS.map((x) => (
                <li key={x.key} data-step={x.key}>
                  <h3>{x.title}</h3>
                  <p className={s.when}>{x.when}</p>
                  <p>{x.text}</p>
                </li>
              ))}
            </ol>
            <p className={s.lull}>Nine quiet days. You are out painting signs.</p>
          </div>
        </section>

        <LatePayers />
        <Matching />
        <Plans />

        <section className={s.questions} aria-labelledby="questions-title">
          <h2 id="questions-title">Five short questions</h2>
          <dl>
            {QUESTIONS.map(([q, a]) => (
              <div key={q}>
                <dt>{q}</dt>
                <dd>{a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer className={s.footer}>
        <a className={s.today} href="#start">
          <span>Total today</span>
          <span>£0.00</span>
        </a>
        <div className={s.footRow}>
          <p>Foldwell makes invoices for people who work alone.</p>
          <nav aria-label="Footer">
            {LINKS.map(([href, text]) => (
              <a key={href} href={href}>
                {text}
              </a>
            ))}
          </nav>
          <a href="mailto:hello@foldwell.example">hello@foldwell.example</a>
        </div>
      </footer>
    </div>
  );
}
