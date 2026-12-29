import { DM_Mono, Jost } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./carpenter-kitchen.module.css";
import { Planner, PlanProvider } from "./planner";
import { Finished, Samples, Stays, Visit } from "./sections";

const jost = Jost({ subsets: ["latin"], weight: ["400", "500", "600"] });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#1b3a30",
  "--sec-muted": "#4d645b",
  "--sec-accent": "#1f5241",
  "--sec-accent-fg": "#ffffff",
  "--sec-birch": "#f5ead3",
  "--sec-birch-deep": "#e3cc9f",
  "--sec-line": "#c9d3cd",
  "--sec-line-warm": "#d3c19c",
  "--sec-soft-on-dark": "#cfe0d6",
  "--font-display": jost.style.fontFamily,
  "--font-body": jost.style.fontFamily,
  "--font-mono": mono.style.fontFamily,
} as CSSProperties;

const WEEKS = [1, 2, 3, 4, 5, 6, 7, 8];
const STEPS = [
  {
    who: "Anselm Fennimore",
    what: "Measures your wall in three heights and draws every unit.",
    from: 1,
    to: 1,
  },
  {
    who: "You",
    what: "Change the drawing until it is right, then sign it. The price is fixed from here.",
    from: 2,
    to: 2,
    you: true,
  },
  {
    who: "Yusra Haddad",
    what: "Chooses the boards, so the grain runs on from door to door, and cuts them.",
    from: 3,
    to: 4,
  },
  {
    who: "Bram Verhoeven",
    what: "Builds bodies and drawers, hangs the doors and numbers each one.",
    from: 4,
    to: 6,
  },
  { who: "Linnea Costa", what: "Oils or paints. Three coats, a day apart.", from: 6, to: 7 },
  {
    who: "Anselm and Bram",
    what: "Take out the old kitchen on Monday, hand over the new one on Friday.",
    from: 8,
    to: 8,
  },
];

export default function CarpenterKitchenPage() {
  return (
    <PlanProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Fennimore
          </a>
          <nav aria-label="Page">
            <a href="#weeks">Eight weeks</a>
            <a href="#samples">Samples</a>
            <a href="#kitchens">Kitchens</a>
          </nav>
          <a className={s.phone} href="tel:+441632960536">
            01632 960536
          </a>
          <a className={s.headerBook} href="#visit">
            Book a visit
          </a>
        </header>

        <main>
          <section className={s.hero} aria-labelledby="hero-title">
            <div className={s.heroHead}>
              <h1 id="hero-title">Kitchens made to your wall, to the centimetre</h1>
              <p>
                Pull the wall to your width. Tap above the worktop to swap a cupboard for a shelf.
              </p>
            </div>
            <Planner />
          </section>

          <section className={s.weeks} id="weeks" aria-labelledby="weeks-title">
            <h2 id="weeks-title">Eight weeks, five days of it in your house</h2>
            <div className={s.chart}>
              <div className={s.scale} aria-hidden="true">
                <span>Week</span>
                {WEEKS.map((w) => (
                  <span key={w}>{w}</span>
                ))}
              </div>
              <ol>
                {STEPS.map((step) => (
                  <li key={step.who} data-you={step.you}>
                    <div>
                      <h3>{step.who}</h3>
                      <p>{step.what}</p>
                      <span className={s.when} aria-hidden="true">
                        {step.from === step.to
                          ? `Week ${step.from}`
                          : `Weeks ${step.from} to ${step.to}`}
                      </span>
                    </div>
                    <span
                      className={s.bar}
                      style={{ "--start": step.from, "--stop": step.to + 1 } as CSSProperties}
                    >
                      <span>
                        {step.from === step.to
                          ? `Week ${step.from}`
                          : `Weeks ${step.from} to ${step.to}`}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <Samples />
          <Finished />
          <Stays />
          <Visit />
        </main>

        <footer className={s.footer}>
          <div>
            <p className={s.brand}>Fennimore</p>
            <address>
              The Drying Shed, Sawpit Road
              <br />
              Aldersyke
            </address>
            <p>
              Workshop open Monday to Friday, 8:00 to 16:30
              <br />
              Saturday 9:00 to 12:00, mind the dust
            </p>
            <p className={s.contact}>
              <a href="tel:+441632960536">01632 960536</a>
              <a href="mailto:hello@fennimore.example">hello@fennimore.example</a>
            </p>
          </div>
        </footer>
      </div>
    </PlanProvider>
  );
}
