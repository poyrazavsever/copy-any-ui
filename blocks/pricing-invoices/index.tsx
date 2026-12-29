import { Plus } from "lucide-react";
import { Golos_Text } from "next/font/google";
import type { CSSProperties } from "react";
import { Compare } from "./compare";
import { Ladder } from "./ladder";
import { Refund } from "./leaving";
import { MonthProvider } from "./month";
import s from "./pricing-invoices.module.css";
import { Start } from "./start";
import { Yearly } from "./yearly";

const golos = Golos_Text({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#10203f",
  "--sec-muted": "#4d5b76",
  "--sec-line": "#d5dde8",
  "--sec-accent": "#067a54",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-deep": "#045c3f",
  "--sec-step": "#0ca873",
  "--sec-mint": "#dcf5e9",
  "--sec-mint-line": "#93d8ba",
  "--sec-on-navy": "#b9c5da",
  "--font-display": golos.style.fontFamily,
  "--font-body": golos.style.fontFamily,
} as CSSProperties;

const rules = [
  [
    "An invoice",
    "Counts on the day you send it. Drafts, quotes, reminders and credit notes are not counted.",
  ],
  ["A month", "Runs from the 1st to the last day. On the 1st the count goes back to zero."],
  ["A person", "Somebody who can send. An accountant who only reads is free on every plan."],
  ["A currency", "One you billed in this month. Your own currency is the first."],
];

/** Invoices sent by an example account on Free, which holds ten. */
const example = [
  ["Jan", 7],
  ["Feb", 9],
  ["Mar", 13],
  ["Apr", 8],
  ["May", 12],
  ["Jun", 14],
] as const;

const questions = [
  [
    "Do I need a card to start?",
    "No. We ask for one when you say yes to a paid plan, and not before.",
  ],
  [
    "Do my customers need an account?",
    "No. They get an email with a PDF and a link to the same invoice in the browser.",
  ],
  [
    "Do you take a share of what I am paid?",
    "No. Bank transfers go straight to your account. If you offer card payment, your card provider charges its own fee.",
  ],
  [
    "Can I move down again?",
    "Yes, from the 1st of the next month. If more people can send than the smaller plan holds, you choose who keeps that right.",
  ],
  [
    "What if your prices change?",
    "We write to you 60 days before. A year you have already paid for keeps its price until it ends.",
  ],
];

export default function PricingInvoicesPage() {
  return (
    <MonthProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            <svg viewBox="0 0 24 28" aria-hidden="true">
              <path d="M1.5 1.5h21v25h-21z" fill="none" stroke="currentColor" strokeWidth="3" />
              <path d="M1.5 14h21v12.5h-21z" fill="currentColor" />
            </svg>
            Halfsheet
          </a>
          <nav aria-label="On this page">
            <a href="#compare">Compare</a>
            <a href="#limits">Limits</a>
            <a href="#leaving">Leaving</a>
            <a href="#questions">Questions</a>
          </nav>
        </header>

        <main>
          <Ladder />
          <Compare />
          <Yearly />

          <section className={s.limitsPart} id="limits" aria-labelledby="limits-title">
            <div>
              <h2 id="limits-title">One busy month costs nothing</h2>
              <p className={s.lead}>
                Go over once and your invoices still leave. Go over two months in a row and we ask
                you to take the next step. Nothing is charged without your yes; if you say no,
                sending waits for the 1st.
              </p>
              <dl className={s.rules}>
                {rules.map(([term, text]) => (
                  <div key={term}>
                    <dt>{term}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <figure className={s.year}>
              <div
                className={s.bars}
                role="img"
                aria-label="Invoices sent on the free plan, which holds ten: January 7, February 9, March 13, April 8, May 12, June 14."
              >
                {example.map(([name, sent]) => (
                  <div key={name} style={{ "--sent": sent } as CSSProperties}>
                    <b>{sent}</b>
                    <i data-over={sent > 10} />
                    <span>{name}</span>
                  </div>
                ))}
                <p>Free holds 10</p>
              </div>
              <figcaption>
                March went over once, so nothing changed. May and June were two in a row, so at the
                end of June we asked about Desk.
              </figcaption>
            </figure>
          </section>

          <section className={s.doors} id="leaving" aria-labelledby="doors-title">
            <h2 id="doors-title">Easy in, easy out</h2>
            <div className={s.door}>
              <h3>Switching to us</h3>
              <ol>
                <li>Upload your client list as a CSV, or paste it from a spreadsheet.</li>
                <li>Type your next invoice number. We carry on from there, with no gap.</li>
                <li>Drop in your old PDFs if you want them searchable next to the new ones.</li>
              </ol>
            </div>
            <div className={s.door}>
              <h3>Leaving us</h3>
              <ol>
                <li>Download every invoice as a PDF and all your data as a CSV.</li>
                <li>Press Close account in the settings. There is no call and no form.</li>
                <li>
                  You can still sign in and download for 90 days. Then we delete it, so keep copies
                  for your tax records.
                </li>
              </ol>
            </div>
            <Refund />
          </section>

          <section className={s.questions} id="questions" aria-labelledby="questions-title">
            <h2 id="questions-title">Questions people ask first</h2>
            <div>
              {questions.map(([question, answer], i) => (
                <details key={question} name="pricing-questions" open={i === 0}>
                  <summary>
                    {question}
                    <Plus aria-hidden="true" />
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section className={s.start} id="start" aria-labelledby="start-title">
            <div>
              <h2 id="start-title">Your first bill from us</h2>
              <p className={s.lead}>
                Every account starts on Free and stays there until your months outgrow it.
              </p>
            </div>
            <Start />
          </section>
        </main>

        <footer className={s.footer}>
          <p>Halfsheet, invoicing for small teams</p>
          <a href="mailto:hello@halfsheet.example">hello@halfsheet.example</a>
          <a href="tel:+441632960118">01632 960118</a>
        </footer>
      </div>
    </MonthProvider>
  );
}
