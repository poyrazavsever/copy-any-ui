import { Plus } from "lucide-react";
import { Albert_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Begin } from "./begin";
import { First } from "./first";
import { PlanProvider } from "./plan-state";
import s from "./pricing-home-cover.module.css";
import { Year } from "./year";

const albert = Albert_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#0a3442",
  "--sec-muted": "#48656f",
  "--sec-line": "#cfe0e7",
  "--sec-accent": "#ffc633",
  "--sec-accent-fg": "#0a3442",
  "--sec-sky": "#e3f3fb",
  "--sec-petrol": "#0c4f63",
  "--sec-on-petrol": "#cfe6ee",
  "--sec-water": "#1e9bd7",
  "--sec-heat": "#f4743b",
  "--sec-idle": "#bdd3dc",
  "--sec-wrong": "#a93211",
  "--font-display": albert.style.fontFamily,
  "--font-body": albert.style.fontFamily,
} as CSSProperties;

const steps = [
  ["7:40", "You ring", "A person answers and asks what has happened and if anybody is in danger."],
  [
    "8:10",
    "We ring back",
    "You hear who is coming and when, and how to shut things off until then.",
  ],
  ["10:30", "Somebody is at the door", "They look first, then tell you what they will do."],
  [
    "11:45",
    "It works, or it is safe",
    "If a part has to be ordered, you get the day it arrives in writing.",
  ],
];

const notCovered = [
  [
    "Faults you knew about",
    "Anything that was broken before the plan began, or in its first 14 days.",
  ],
  ["Damage by others", "Harm done by building work, by pets or by a repair someone else began."],
  ["A new boiler", "We repair yours. If it cannot be repaired, we give you a price for a new one."],
  ["Beyond your boundary", "Pipes, drains and cables under the street belong to the network."],
];

const questions = [
  [
    "Can I change the plan later?",
    "Yes, once a month. Add a part and it is covered after 14 days. Take one away and the price falls from the next payment.",
  ],
  [
    "What does the amount per repair mean?",
    "It is your share of each visit that ends in a repair. Pay more then, and you pay less each month. Yearly checks never cost extra.",
  ],
  [
    "I rent my home. Is this for me?",
    "Usually not. Heating, water and wiring are mostly the owner's job, so ask your landlord first.",
  ],
  [
    "How do I leave?",
    "Write to us at any time. You have 14 days to change your mind at the start. After that a monthly plan ends with the month you have paid for.",
  ],
];

export default function PricingHomeCoverPage() {
  return (
    <PlanProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            <svg viewBox="0 0 28 26" aria-hidden="true">
              <path d="M14 1 27 12v13H1V12z" fill="currentColor" />
              <path d="M10 25v-9h8v9z" fill="var(--sec-accent)" />
            </svg>
            Nettlebeck
          </a>
          <nav aria-label="On this page">
            <a href="#ring">When you ring</a>
            <a href="#not">Not covered</a>
            <a href="#checks">Checks</a>
            <a href="#questions">Questions</a>
          </nav>
          <a className={s.phone} href="tel:+441632960551">
            01632 960551
          </a>
        </header>

        <main>
          <First />

          <section className={s.ring} id="ring" aria-labelledby="ring-title">
            <div>
              <h2 id="ring-title">When you ring</h2>
              <p>
                A cold Tuesday, as an example. We try to come the same day; in a storm or a hard
                frost it can take longer, and then we say so on the phone.
              </p>
            </div>
            <ol>
              {steps.map(([time, title, text]) => (
                <li key={time}>
                  <b>{time}</b>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className={s.not} id="not" aria-labelledby="not-title">
            <h2 id="not-title">What we do not cover</h2>
            <dl>
              {notCovered.map(([term, text]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          </section>

          <Year />

          <section className={s.questions} id="questions" aria-labelledby="questions-title">
            <h2 id="questions-title">Good to know</h2>
            <div>
              {questions.map(([question, answer]) => (
                <details key={question} name="cover-questions">
                  <summary>
                    {question}
                    <Plus aria-hidden="true" />
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </section>

          <Begin />
        </main>

        <footer className={s.footer}>
          <p>Nettlebeck Home Care, 4 Glazier Row, Hartsby</p>
          <a href="mailto:help@nettlebeck.example">help@nettlebeck.example</a>
        </footer>
      </div>
    </PlanProvider>
  );
}
