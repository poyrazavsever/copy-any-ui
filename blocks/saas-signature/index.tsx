import { Geist, Hedvig_Letters_Serif, Mrs_Saint_Delafield } from "next/font/google";
import type { CSSProperties } from "react";
import { Hero } from "./hero";
import { Order } from "./order";
import { Price } from "./price";
import { RecordOfSigning } from "./record";
import { Reminders } from "./reminders";
import s from "./saas-signature.module.css";
import { SampleProvider } from "./sample";
import { Start } from "./start";
import { Templates } from "./templates";

const display = Hedvig_Letters_Serif({ subsets: ["latin"], weight: "400" });
const body = Geist({ subsets: ["latin"] });
const script = Mrs_Saint_Delafield({ subsets: ["latin"], weight: "400" });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#131c55",
  "--sec-muted": "#525a85",
  "--sec-accent": "#1c2fa8",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-muted": "#ccd3fb",
  "--sec-accent-line": "#5464c9",
  "--sec-line": "#cdd2e8",
  "--sec-soft": "#eef0fa",
  "--sec-ghost": "#c3caec",
  "--sec-leaf": "#46ab33",
  "--sec-alert": "#a8261c",
  "--sec-ink": "#17257f",
  "--sec-ink-wet": "#3d62ff",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
  "--font-script": script.style.fontFamily,
} as CSSProperties;

const LINKS = [
  ["#order", "Signing order"],
  ["#templates", "Templates"],
  ["#record", "Record"],
  ["#price", "Prices"],
];

const QUESTIONS = [
  [
    "Does the other person need an account?",
    "No. They get an email with a link, read the page and sign it. Any phone from the last few years will do.",
  ],
  [
    "What if they want to change something?",
    "They write a note instead of signing. You change the page and send it again. The old version stays in the record, marked as replaced.",
  ],
  [
    "Can I still use paper?",
    "Yes. Print the page, have it signed, photograph it and add it to the same record.",
  ],
  [
    "Where are my documents kept?",
    "On servers in the European Union, encrypted. You can download everything at any time, and what you delete is gone after 30 days.",
  ],
  [
    "What happens when I stop paying?",
    "You can no longer send. Reading and downloading what was signed stays open, for you and for the people who signed.",
  ],
];

export default function SaasSignaturePage() {
  return (
    <SampleProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Fairhand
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
          <Order />
          <Templates />
          <RecordOfSigning />

          <section className={s.legal} aria-labelledby="legal-title">
            <h2 id="legal-title">Will it hold up? Ask what your country requires.</h2>
            <div>
              <p>
                Many everyday agreements can be signed electronically in many countries. The rules
                differ, and so does the kind of signature they ask for.
              </p>
              <p>
                Some papers often need more: a will, the sale of a house, some guarantees. That can
                mean ink, a witness or a notary.
              </p>
              <p>
                Fairhand records what happened. It cannot tell you whether that is enough for your
                contract. For anything that matters, ask a lawyer or your trade association before
                you send it.
              </p>
            </div>
          </section>

          <Reminders />
          <Price />

          <section className={s.questions} aria-labelledby="questions-title">
            <h2 id="questions-title">Before you ask</h2>
            <div>
              {QUESTIONS.map(([q, a]) => (
                <details key={q} name="questions">
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </section>

          <Start />
        </main>

        <footer className={s.footer}>
          <p>Fairhand, 3 Bobbin Yard, Corvedon</p>
          <p>
            <a href="mailto:hello@fairhand.example">hello@fairhand.example</a>
            <a href="tel:+441632960519">01632 960519</a>
          </p>
        </footer>
      </div>
    </SampleProvider>
  );
}
