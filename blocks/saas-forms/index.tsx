import { Reddit_Mono, Reddit_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Answers } from "./answers";
import { Examples } from "./examples";
import { Hero } from "./hero";
import { Logic } from "./logic";
import s from "./saas-forms.module.css";
import { FormProvider } from "./store";
import { Take } from "./take";

const sans = Reddit_Sans({ subsets: ["latin"] });
const mono = Reddit_Mono({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#06302a",
  "--sec-muted": "#48655d",
  "--sec-accent": "#ff5a9d",
  "--sec-accent-fg": "#06302a",
  "--sec-tint": "#ffe6f0",
  "--sec-line": "#c4d2cd",
  "--sec-soft-on-dark": "#a9c7bd",
  "--sec-line-on-dark": "#2c564d",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
  "--font-mono": mono.style.fontFamily,
} as CSSProperties;

const LINKS = [
  ["#examples", "Examples"],
  ["#logic", "Logic"],
  ["#data", "Your data"],
  ["#price", "Price"],
];

const SPAM = [
  [
    "A hidden question",
    "People cannot see it. Whatever fills it in is almost certainly a machine.",
  ],
  ["A stopwatch", "Five answers in under a second were not typed by a person."],
  ["A side drawer", "Doubtful answers wait there for 30 days, so you can rescue a real customer."],
];

const DATA = [
  [
    "Who can read them?",
    "You and the people you invite. Our staff only when you ask for help and press Allow.",
  ],
  ["For how long?", "Until you delete them. Or set a form to delete its answers after 30 days."],
  ["And advertisers?", "They get nothing. We live from the £9, not from your customers."],
];

const PRICES = [
  ["Forms", "3", "No limit"],
  ["Answers a month", "100", "5,000"],
  ["All five question types", "Yes", "Yes"],
  ["Questions that branch", "Yes", "Yes"],
  ["People on your team", "1", "10"],
  ["“Made with Askrow” under the form", "Shown", "Gone"],
];

export default function SaasFormsPage() {
  return (
    <FormProvider>
      <div className={s.root} style={theme} id="top">
        <main>
          <div className={s.split}>
            <header className={s.header}>
              <a className={s.brand} href="#top">
                <svg viewBox="0 0 30 26" width="30" height="26" aria-hidden="true">
                  <path d="M0 0h22v6H0zM0 20h22v6H0z" />
                  <path data-row="" d="M8 10h22v6H8z" />
                </svg>
                Askrow
              </a>
              <nav aria-label="Page">
                {LINKS.map(([href, label]) => (
                  <a key={href} href={href}>
                    {label}
                  </a>
                ))}
              </nav>
              <a className={s.button} href="#start">
                Start free
              </a>
            </header>
            <Hero />
          </div>

          <Answers />
          <Examples />
          <Logic />

          <section className={s.spam} aria-labelledby="spam-title">
            <h2 id="spam-title">No puzzles for your customers</h2>
            <div>
              <p>
                Nobody has to pick out traffic lights to book a table. Askrow sorts out spam
                quietly, in three ways.
              </p>
              <dl>
                {SPAM.map(([term, text]) => (
                  <div key={term}>
                    <dt>{term}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
              <p>Some spam will still slip through. One click puts it in the drawer.</p>
            </div>
          </section>

          <section className={s.data} id="data" aria-labelledby="data-title">
            <h2 id="data-title">Where your answers live</h2>
            <p className={s.city}>
              <b>Helsinki</b> Every answer is stored here, encrypted.
            </p>
            <p className={s.city}>
              <b>Lisbon</b> A second copy, made every night.
            </p>
            <dl>
              {DATA.map(([q, a]) => (
                <div key={q}>
                  <dt>{q}</dt>
                  <dd>{a}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className={s.price} id="price" aria-labelledby="price-title">
            <table>
              <caption className={s.hidden}>What the two plans include</caption>
              <thead>
                <tr>
                  <td>
                    <h2 id="price-title">Two prices, one difference: how much you ask</h2>
                  </td>
                  <th scope="col">
                    Small <b>£0</b> <span>for as long as you like</span>
                  </th>
                  <th scope="col">
                    Busy <b>£9</b> <span>a month, or £90 a year</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {PRICES.map(([what, small, busy]) => (
                  <tr key={what}>
                    <th scope="row">{what}</th>
                    <td>{small}</td>
                    <td>{busy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              Answer number 101 is not lost. The form stays open, and the answer waits until next
              month or until you change to Busy.
            </p>
          </section>

          <Take />
        </main>

        <footer className={s.footer}>
          <p>Askrow, 12 Fallowgate, Dunmarrow</p>
          <p>
            <a href="mailto:hello@askrow.example">hello@askrow.example</a>
            <a href="tel:+441632960358">01632 960358</a>
          </p>
          <p>We answer Monday to Friday, 9:00 to 17:00.</p>
        </footer>
      </div>
    </FormProvider>
  );
}
