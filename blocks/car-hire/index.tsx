import { Archivo } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./car-hire.module.css";
import { HireProvider } from "./hire";
import { Places, Receipt, Seasons } from "./parts";
import { Road } from "./road";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"] });

const theme = {
  "--page-bg": "#ffffff",
  "--page-air": "#e2eaf0",
  "--page-fg": "#1b3246",
  "--page-muted": "#506476",
  "--page-line": "#cdd8e0",
  "--page-road": "#2c4459",
  "--page-road-fg": "#f2f7fa",
  "--page-road-muted": "#bccbd7",
  "--page-accent": "#ff6a1a",
  "--page-accent-fg": "#14283a",
  "--page-accent-soft": "#fff0e6",
  "--font-display": archivo.style.fontFamily,
  "--font-body": archivo.style.fontFamily,
} as CSSProperties;

const bring = [
  {
    what: "Your driving licence",
    why: "The card itself, held for at least a year. A photo of it is not enough.",
  },
  {
    what: "A bank card in your name",
    why: "We hold £200 on it and let it go the day you are back. Debit is fine.",
  },
  {
    what: "Something with your address",
    why: "A bill or a letter from the last three months, on paper or on your phone.",
  },
];

const questions = [
  {
    q: "How old do I have to be?",
    a: "23 for the small cars, 25 for the seven seater and the van. There is no upper limit and no extra charge for young drivers.",
  },
  {
    q: "What if my train is late?",
    a: "Send us a message. We keep the car until we close, and if you arrive after that we leave the key in a coded box.",
  },
  {
    q: "Can I take the car to the islands?",
    a: "Yes, on any ferry. Tell us first, so the breakdown service knows where you are.",
  },
  {
    q: "What if I have to cancel?",
    a: "Free until nine o'clock the day before. After that we ask for the first day.",
  },
];

export default function CarHirePage() {
  return (
    <HireProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Tarrow
          </a>
          <nav aria-label="Main">
            <a href="#prices">Prices</a>
            <a href="#rules">Fuel and miles</a>
            <a href="#places">Where</a>
          </nav>
          <a className={s.call} href="tel:+441632960364">
            01632 960364
          </a>
        </header>

        <main>
          <Road />
          <Receipt />
          <Seasons />

          <section className={s.bring} aria-labelledby="bring-title">
            <h2 id="bring-title">Put these three things in your bag</h2>
            <ol>
              {bring.map((b) => (
                <li key={b.what}>
                  <h3>{b.what}</h3>
                  <p>{b.why}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className={s.rules} id="rules" aria-labelledby="rules-title">
            <h2 id="rules-title">Fuel and miles, in plain words</h2>
            <div className={s.miles}>
              <p className={s.big}>
                200 <span>miles a day</span>
              </p>
              <p>
                That is included, and the days add up: three days are 600 miles, however you spread
                them. After that a mile costs 15p.
              </p>
            </div>
            <div>
              <h3>Petrol and diesel</h3>
              <p>
                You get it full, you bring it back full. If you forget, we fill it at the pump price
                and add £10 for the walk.
              </p>
            </div>
            <div>
              <h3>Electric</h3>
              <p>
                You get it charged. Bring it back with whatever is left, above a fifth. The charging
                card is in the glove box and what you use is billed at cost.
              </p>
            </div>
          </section>

          <Places />

          <section className={s.questions} aria-labelledby="questions-title">
            <h2 id="questions-title">Before you ask</h2>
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
          <p>Tarrow Car Hire, 3 Falconer Loan, Inverness</p>
          <a href="mailto:keys@tarrow.example">keys@tarrow.example</a>
          <a href="tel:+441632960364">01632 960364</a>
        </footer>
      </div>
    </HireProvider>
  );
}
