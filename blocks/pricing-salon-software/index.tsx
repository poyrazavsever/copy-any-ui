import { ChevronDown } from "lucide-react";
import { Red_Hat_Text } from "next/font/google";
import type { CSSProperties } from "react";
import { AfterTrial } from "./after-trial";
import { ChairArt } from "./chair-art";
import { ChairRow } from "./chair-row";
import { Compare } from "./compare";
import { Modules } from "./modules";
import { Controls, HeaderSum, PlanTable } from "./plan-table";
import s from "./pricing-salon-software.module.css";
import { SalonProvider } from "./salon";
import { StartForm } from "./start-form";

const text = Red_Hat_Text({ subsets: ["latin"], weight: "variable" });

const theme = {
  "--sec-bg": "#f1eafb",
  "--sec-floor": "#dccdf3",
  "--sec-floor-deep": "#c5b0e4",
  "--sec-fg": "#35123b",
  "--sec-muted": "#64446b",
  "--sec-accent": "#d62d10",
  "--sec-accent-fg": "#ffffff",
  "--sec-line": "rgba(53, 18, 59, 0.22)",
  "--sec-on-dark": "#f1eafb",
  "--sec-on-dark-muted": "#c9b3dc",
  "--sec-on-dark-line": "rgba(241, 234, 251, 0.28)",
  "--font-display": text.style.fontFamily,
  "--font-body": text.style.fontFamily,
} as CSSProperties;

const questions = [
  {
    q: "What counts as a chair?",
    a: "Any place where you look after one client at a time: a styling chair, a barber’s chair, a nail desk, a treatment bed. Wash basins and waiting seats do not count.",
  },
  {
    q: "I rent chairs to freelancers. Do they pay too?",
    a: "No. A chair is a chair, whoever stands behind it. Each freelancer can have a login, and sees only their own clients and takings.",
  },
  {
    q: "What if a chair stands empty for a while?",
    a: "Take it out and the next monthly bill is lower. If you paid for the year, we credit the unused full months to your next one. The chair’s past appointments stay in the diary.",
  },
  {
    q: "We have more than twelve chairs.",
    a: "Full Head goes on in the same way: £5 a month for every further chair. With more than three salons, call us and we set up the accounts with you.",
  },
  {
    q: "Can I take my clients with me if I leave?",
    a: "Yes. You can download names, numbers, notes and appointments as a spreadsheet at any time, and until day 90 if you do not continue after the trial.",
  },
];

export default function PricingSalonSoftwarePage() {
  return (
    <SalonProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top" aria-label="Quarter Turn, to the top">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 3a10 10 0 1 0 10 10H11Z" />
              <path className={s.brandTurn} d="M14 0a10 10 0 0 1 10 10H14Z" />
            </svg>
            <span>Quarter Turn</span>
          </a>
          <nav aria-label="On this page">
            <a href="#extras">Extras</a>
            <a href="#compare">Compare</a>
            <a href="#trial">After the trial</a>
            <a href="#questions">Questions</a>
          </nav>
          <HeaderSum />
          <a className={s.headerStart} href="#start">
            Try it free
          </a>
        </header>

        <main>
          <section className={s.stage} aria-labelledby="stage-title">
            <div className={s.stageHead}>
              <h1 id="stage-title">
                Count your chairs. <br />
                That is the price.
              </h1>
              <Controls />
            </div>
            <ChairRow />
          </section>
          <div className={s.floor}>
            <PlanTable />
            <p className={s.small}>
              Diary software for hair, nails and beauty. Prices without VAT. No contract on monthly
              plans.
            </p>
          </div>

          <section className={s.extras} id="extras" aria-labelledby="extras-title">
            <h2 id="extras-title">Switch on what you would use.</h2>
            <Modules />
          </section>

          <section className={s.compare} id="compare" aria-labelledby="compare-title">
            <h2 id="compare-title">The small differences</h2>
            <Compare />
          </section>

          <AfterTrial />

          <section className={s.questions} id="questions" aria-labelledby="questions-title">
            <h2 id="questions-title">Five questions salons ask</h2>
            <div>
              {questions.map(({ q, a }, i) => (
                <details key={q} name="salon-questions" open={i === 0}>
                  <summary>
                    {q}
                    <ChevronDown size={24} aria-hidden="true" />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </section>

          <section className={s.start} id="start" tabIndex={-1} aria-labelledby="start-title">
            <div className={s.startArt}>
              <ChairArt turn={32} />
            </div>
            <div className={s.startText}>
              <h2 id="start-title">Take a seat.</h2>
              <StartForm />
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <p>Quarter Turn, 9 Fennimore Yard, Brackenhythe</p>
          <a href="tel:+441632960607">01632 960607</a>
          <a href="mailto:hello@quarterturn.example">hello@quarterturn.example</a>
          <p>Phone open Tuesday to Saturday, 9 to 5</p>
        </footer>
      </div>
    </SalonProvider>
  );
}
