import { Plus } from "lucide-react";
import { Albert_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Calendar } from "./calendar";
import s from "./money-app.module.css";
import { Phone } from "./phone";
import { Plans } from "./plans";
import { Pots } from "./pots";
import { Scale } from "./scale";
import { Month } from "./store";
import { Two } from "./two";

const face = Albert_Sans({ subsets: ["latin"], weight: ["500", "700", "900"] });

const theme = {
  "--page-bg": "#f8e63c",
  "--page-fg": "#12291e",
  "--page-muted": "#4c6055",
  "--page-accent": "#12291e",
  "--page-accent-fg": "#ffffff",
  "--page-sheet": "#ffffff",
  "--page-mist": "#eef2ec",
  "--page-line": "#c5d0c8",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

const NOT = [
  ["No loans", "We never offer you money you do not have."],
  ["No adverts", "Not in the app, and not in your inbox."],
  ["No score", "You are not a number out of a thousand."],
  ["No share tips", "This is about the milk and the rent."],
];

const SAFE = [
  [
    "We are not a bank",
    "Your money stays in the account where it is now. The app only counts it, and it cannot pay or move anything.",
  ],
  [
    "We never ask for your bank password",
    "You type in your pay and your bills, or load the file your bank lets you download.",
  ],
  [
    "You can take it all away",
    "One button gives you a file with everything in it. Another one deletes it from our side within 30 days.",
  ],
];

const QUESTIONS = [
  [
    "Why does it show less than my bank does?",
    "Your bank shows what is in the account tonight. We take off the bills that still have to come this month. What remains is what you can spend.",
  ],
  [
    "What if I am paid every week?",
    "Set your own paydays. The month then becomes a week and the sum stays the same.",
  ],
  [
    "Can it warn me before I run short?",
    "Yes. When the number for a day drops under a line you choose, you get one message. It is a sum, not advice.",
  ],
];

export default function MoneyAppPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <Month>
        <header className={s.header}>
          <a href="#top" className={s.brand}>
            Oddment
          </a>
          <nav aria-label="Main">
            <a href="#bills">Bills</a>
            <a href="#pots">Pots</a>
            <a href="#plans">Prices</a>
          </nav>
        </header>
        <main>
          <section className={s.hero}>
            <h1>
              Know what <br />
              is left
            </h1>
            <div className={s.intro}>
              <p>
                Your balance forgets the bills that are still to come. Oddment takes them off first
                and tells you what you can spend today.
              </p>
              <a href="#plans" className={s.button}>
                Start for free
              </a>
            </div>
            <Phone />
            <Scale />
          </section>
          <Calendar />
          <Pots />
          <Two />
          <section className={s.not} aria-labelledby="not-title">
            <h2 id="not-title">What it does not do</h2>
            <ul>
              {NOT.map(([what, why]) => (
                <li key={what}>
                  <h3>{what}</h3>
                  <p>{why}</p>
                </li>
              ))}
            </ul>
          </section>
          <section className={s.safe} aria-labelledby="safe-title">
            <h2 id="safe-title">Safe, in plain words</h2>
            <dl>
              {SAFE.map(([what, how]) => (
                <div key={what}>
                  <dt>{what}</dt>
                  <dd>{how}</dd>
                </div>
              ))}
            </dl>
          </section>
          <Plans />
          <section className={s.questions} aria-labelledby="questions-title">
            <h2 id="questions-title">Asked before</h2>
            <div>
              {QUESTIONS.map(([q, a]) => (
                <details key={q}>
                  <summary>
                    {q}
                    <Plus size={24} strokeWidth={2.5} aria-hidden="true" />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </section>
        </main>
        <footer className={s.footer}>
          <p className={s.brand}>Oddment</p>
          <p>The figures on this page are an example month.</p>
          <a href="mailto:hello@oddment.example">hello@oddment.example</a>
        </footer>
      </Month>
    </div>
  );
}
