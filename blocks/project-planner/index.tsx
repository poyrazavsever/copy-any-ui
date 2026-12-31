import { Wix_Madefor_Display } from "next/font/google";
import type { CSSProperties } from "react";
import { Board } from "./board";
import s from "./project-planner.module.css";
import { Paste, Seats } from "./tools";

const sans = Wix_Madefor_Display({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#e4e1db",
  "--page-paper": "#ffffff",
  "--page-fg": "#1d1b18",
  "--page-muted": "#5d5850",
  "--page-line": "#dad6cf",
  "--page-accent": "#ff5a1f",
  "--page-accent-deep": "#b93300",
  "--page-second": "#08625e",
  "--page-second-fg": "#eefaf8",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

const without = [
  ["Chat", "You have one already."],
  ["Points and velocity", "Days are fine."],
  ["Colours for priority", "The order is the priority."],
  ["A field for everything", "Who, when, what first. Then notes."],
  ["Screen watching", "Never."],
];

const steps = [
  ["Copy two columns", "The jobs and how many days they take. Leave the rest where it is."],
  ["Paste them here", "One line becomes one job, one after the other."],
  ["Say who", "Drop a name on each job. Everybody gets one email with their own days."],
];

const questions = [
  [
    "Can two people share a job?",
    "No. Two people means nobody is sure. Split the job, or let one of them ask the other for help.",
  ],
  [
    "Does it know about holidays?",
    "Bank holidays, yes, for the country you choose. Your own days off you drag in like a job.",
  ],
  [
    "Can clients look at the plan?",
    "Yes, with a link that only shows names of jobs and dates. You can close the link at any time.",
  ],
  [
    "How do we leave?",
    "Export everything as one spreadsheet, on any day, on any plan. Then close the account yourself.",
  ],
];

export default function ProjectPlannerPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Shuntly
        </a>
        <nav aria-label="Main">
          <a href="#without">Left out</a>
          <a href="#prices">Prices</a>
          <a href="#spreadsheet">From a spreadsheet</a>
        </nav>
        <a className={s.start} href="#prices">
          Start free
        </a>
      </header>

      <main>
        <Board>
          <section className={s.without} id="without" aria-labelledby="without-title">
            <h2 id="without-title">Left out on purpose</h2>
            <ul>
              {without.map(([what, why]) => (
                <li key={what}>
                  <s>{what}</s>
                  <span>{why}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className={s.prices} id="prices" aria-labelledby="prices-title">
            <h2 id="prices-title">One price, count the people</h2>
            <Seats />
          </section>

          <section className={s.sheet} id="spreadsheet" aria-labelledby="sheet-title">
            <div>
              <h2 id="sheet-title">Your spreadsheet is nearly a plan</h2>
              <ol>
                {steps.map(([what, how]) => (
                  <li key={what}>
                    <h3>{what}</h3>
                    <p>{how}</p>
                  </li>
                ))}
              </ol>
            </div>
            <Paste />
          </section>

          <section className={s.questions} aria-labelledby="questions-title">
            <h2 id="questions-title">Before you move in</h2>
            <dl>
              {questions.map(([q, a]) => (
                <div key={q}>
                  <dt>{q}</dt>
                  <dd>{a}</dd>
                </div>
              ))}
            </dl>
          </section>
        </Board>
      </main>

      <footer className={s.footer}>
        <span>Shuntly, 6 Turntable Road, Derby</span>
        <a href="mailto:start@shuntly.example">start@shuntly.example</a>
        <a href="#top">Back to the plan</a>
      </footer>
    </div>
  );
}
