import { Mona_Sans, Public_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Box } from "./box";
import s from "./chocolate-maker.module.css";
import { ChoiceProvider } from "./choice";
import { HOURS, STEPS } from "./data";
import { Hero } from "./hero";
import { Origin } from "./origin";
import { Scale } from "./scale";

const display = Mona_Sans({ subsets: ["latin"], axes: ["wdth"] });
const body = Public_Sans({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#fff6f7",
  "--page-fg": "#35150f",
  "--page-muted": "#75514c",
  "--page-accent": "#35150f",
  "--page-accent-fg": "#fff6f7",
  "--page-line": "#ecd3d5",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const TASTE = [
  { do: "Look", text: "Tilt it to the window. It should shine like a wet pebble." },
  { do: "Snap", text: "Near your ear. A clean crack, no crumbs." },
  { do: "Warm it", text: "Ten seconds between two fingers. Now smell it." },
  {
    do: "Wait",
    text: "It melts just below the heat of your mouth. The taste comes in three parts.",
  },
];

export default function ChocolateMakerPage() {
  return (
    <ChoiceProvider theme={theme}>
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Sixfold
        </a>
        <nav aria-label="Main">
          <a href="#bars">Bars</a>
          <a href="#beans">Beans</a>
          <a href="#made">Making</a>
          <a href="#box">Fill a box</a>
          <a href="#shop">Shop</a>
        </nav>
      </header>

      <main id="top">
        <Hero />
        <Scale />
        <Origin />

        <section className={s.made} id="made" aria-labelledby="made-title">
          <h2 id="made-title">Two weeks on the farm, four days with us</h2>
          <ol>
            {STEPS.map((step) => (
              <li key={step.name} style={{ "--heat": step.degrees / 125 } as CSSProperties}>
                <p className={s.heat}>
                  <span>{step.degrees}°</span>
                </p>
                <h3>{step.name}</h3>
                <p className={s.time}>{step.time}</p>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.tasting} aria-labelledby="tasting-title">
          <svg viewBox="0 0 150 150" aria-hidden="true">
            <use href="#chocolate-piece" width="150" height="150" />
            <path d="M28 104L104 28H122V46L46 122H28Z" fill="#fff" opacity="0.14" />
          </svg>
          <div>
            <h2 id="tasting-title">Please do not chew</h2>
            <ol>
              {TASTE.map((t) => (
                <li key={t.do}>
                  <h3>{t.do}</h3>
                  <p>{t.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <Box />

        <section className={s.shop} id="shop" aria-labelledby="shop-title">
          <div>
            <h2 id="shop-title">Follow the smell</h2>
            <p>
              The shop is the front of the workshop. There is always something broken on a plate,
              and you may always have some.
            </p>
            <address>
              4 Bellhouse Steps, Averleigh
              <br />
              <a href="tel:+441632960528">01632 960528</a>
              <br />
              <a href="mailto:hello@sixfold.example">hello@sixfold.example</a>
            </address>
          </div>
          <dl>
            {HOURS.map(([day, time]) => (
              <div key={day}>
                <dt>{day}</dt>
                <dd>{time}</dd>
              </div>
            ))}
          </dl>
          <p className={s.allergy}>
            There is no milk and no nut in our bars, but hazelnuts and milk powder are used in the
            same room. If you have an allergy, please talk to us first.
          </p>
        </section>
      </main>

      <footer className={s.footer}>
        <p className={s.brand}>Sixfold</p>
        <p>Six bars since we could agree on six.</p>
        <a href="#top">Back to the top</a>
      </footer>
    </ChoiceProvider>
  );
}
