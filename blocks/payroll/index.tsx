import { Sofia_Sans, Sofia_Sans_Semi_Condensed } from "next/font/google";
import type { CSSProperties } from "react";
import { Exports, Payslip, Price, Year } from "./parts";
import { PayRun } from "./pay-run";
import s from "./payroll.module.css";

const display = Sofia_Sans_Semi_Condensed({ subsets: ["latin"] });
const body = Sofia_Sans({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#ebe5fa",
  "--page-fg": "#28134a",
  "--page-muted": "#5e4b7d",
  "--page-line": "#cfc4ea",
  "--page-sheet": "#f8f5ff",
  "--page-deep": "#28134a",
  "--page-deep-fg": "#f3eeff",
  "--page-deep-muted": "#bcabdc",
  "--page-deep-line": "#4a3373",
  "--page-accent": "#c9f23c",
  "--page-accent-fg": "#28134a",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const questions = [
  {
    q: "What do I do before the first run?",
    a: "Upload last month's payslips. We read the names and sums, you check them once, and April becomes the month we compare with.",
  },
  {
    q: "Who decides that a row needs a look?",
    a: "A simple rule: if any line differs from last month, it is flagged. You can add a limit, so a change under £5 passes.",
  },
  {
    q: "Can I pay while a row is open?",
    a: "No. The button waits until every flag is answered. You can move a person to a later run instead.",
  },
  {
    q: "Are the taxes on this page right?",
    a: "They are examples with round rates, so that you can follow the sums. Your real rates depend on tax codes and the current year.",
  },
];

export default function PayrollPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Settlewell
        </a>
        <nav aria-label="Page">
          <a href="#payslip">Payslip</a>
          <a href="#year">Paydays</a>
          <a href="#files">Exports</a>
          <a href="#price">Price</a>
        </nav>
      </header>

      <main>
        <section className={s.hero}>
          <div className={s.heroTop}>
            <h1>Payday, checked</h1>
            <p>
              Five people earn the same as last month. Look at the other three, then pay everyone at
              once.
            </p>
          </div>
          <PayRun />
        </section>

        <section className={s.payslip} id="payslip" aria-labelledby="payslip-title">
          <h2 id="payslip-title">A payslip Leila can explain to her mother</h2>
          <Payslip />
        </section>

        <section className={s.yearBox} id="year" aria-labelledby="year-title">
          <Year />
        </section>

        <section className={s.filesBox} id="files" aria-labelledby="files-title">
          <Exports />
        </section>

        <section className={s.priceBox} id="price" aria-labelledby="price-title">
          <Price />
        </section>

        <section className={s.asked} aria-labelledby="asked-title">
          <h2 id="asked-title">Before you hand us your payroll</h2>
          <dl>
            {questions.map((x) => (
              <div key={x.q}>
                <dt>{x.q}</dt>
                <dd>{x.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer className={s.footer}>
        <p>Settlewell, 6 Mulberry Yard, Sheffield</p>
        <a href="mailto:hello@settlewell.example">hello@settlewell.example</a>
        <a href="tel:+441632960158">01632 960158</a>
        <p className={s.small}>
          People, sums and tax rates on this page are examples. This is not tax advice.
        </p>
      </footer>
    </div>
  );
}
