import { Plus } from "lucide-react";
import { Funnel_Display, Funnel_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Card } from "./card";
import { Contacts } from "./contacts";
import { Hero } from "./hero";
import { Once } from "./once";
import { Price } from "./price";
import s from "./saas-crm-small.module.css";
import { BookProvider } from "./store";
import { Van } from "./van";

const display = Funnel_Display({ subsets: ["latin"] });
const body = Funnel_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#dde6df",
  "--sec-fg": "#0b3a2c",
  "--sec-muted": "#43604f",
  "--sec-accent": "#ffe100",
  "--sec-accent-fg": "#0b3a2c",
  "--sec-accent-muted": "#4a5410",
  "--sec-sheet": "#f1f5f1",
  "--sec-line": "#b4c5b9",
  "--sec-deep-muted": "#b9cfc2",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const LINKS = [
  ["#card", "Customer card"],
  ["#money", "Quote to paid"],
  ["#van", "In the van"],
  ["#price", "Price"],
];

const NOT = [
  [
    "Newsletters",
    "It sends quotes and invoices. For a mailing to everybody, use something made for it.",
  ],
  ["Bookkeeping", "Your bookkeeper gets a tidy file every month. The books stay with them."],
  ["Forecasts", "It adds up what you quoted. It does not guess who will say yes."],
  [
    "Fifty people",
    "The list stops being nice at about fifteen. Then you need a bigger tool, and we say so.",
  ],
];

const QUESTIONS = [
  [
    "What if there is no signal on the roof?",
    "Write it down anyway. The phone keeps your notes and sends them when it is back in range.",
  ],
  [
    "Who sees what a customer pays?",
    "Up to five, everybody does. On the larger plan you choose for each person.",
  ],
  [
    "Can I take my list with me?",
    "Yes. One button gives you customers, notes and invoices as a spreadsheet, on any day, also after you cancel.",
  ],
  [
    "Where is the list kept?",
    "On servers in the United Kingdom, encrypted, with a copy every night. We look inside only when you ask us to.",
  ],
  [
    "May I keep notes about people?",
    "Keep what the job needs, such as the gate and the dog. A customer can ask to see their card, and you can print it for them.",
  ],
];

export default function SaasCrmSmallPage() {
  return (
    <BookProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            <svg viewBox="0 0 28 32" width="28" height="32" aria-hidden="true">
              <path fill="var(--sec-fg)" d="M0 0h28v9H0z" />
              <path fill="var(--sec-accent)" d="M0 9h28v23H0z" />
              <path
                fill="none"
                stroke="var(--sec-fg)"
                strokeWidth="3.500"
                d="M7.500 20.500l4.500 4.500 8.500-10"
              />
            </svg>
            Hallpad
          </a>
          <nav aria-label="Page">
            {LINKS.map(([href, label]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </nav>
          <a className={s.solid} href="#start">
            Try it free
          </a>
        </header>

        <main>
          <Hero />
          <Card />
          <Once />
          <Van />
          <Contacts />

          <section className={s.not} aria-labelledby="not-title">
            <h2 id="not-title">What it does not do</h2>
            <dl>
              {NOT.map(([what, why]) => (
                <div key={what}>
                  <dt>{what}</dt>
                  <dd>{why}</dd>
                </div>
              ))}
            </dl>
          </section>

          <Price />

          <section className={s.questions} aria-labelledby="questions-title">
            <h2 id="questions-title">Before you ask</h2>
            <div>
              {QUESTIONS.map(([q, a], i) => (
                <details key={q} open={i === 0}>
                  <summary>
                    {q}
                    <Plus size={22} aria-hidden="true" />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <p>Hallpad, 7 Sailcloth Mews, Ollerdine</p>
          <p>
            <a href="tel:+441632960904">01632 960904</a>
            <a href="mailto:hello@hallpad.example">hello@hallpad.example</a>
          </p>
          <p>Monday to Friday, 8:00 to 17:00. We call back.</p>
        </footer>
      </div>
    </BookProvider>
  );
}
