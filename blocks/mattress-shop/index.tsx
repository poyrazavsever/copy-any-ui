import { Afacad } from "next/font/google";
import type { CSSProperties } from "react";
import { Beds, Prices } from "./beds";
import { Hero } from "./hero";
import s from "./mattress-shop.module.css";
import { ShopProvider } from "./shop";
import { Trial } from "./trial";
import { Dock, Visit } from "./visit";

const afacad = Afacad({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#0f1b45",
  "--sec-fg": "#fff6ea",
  "--sec-muted": "#b9c8ee",
  "--sec-accent": "#ffa766",
  "--sec-accent-fg": "#14214f",
  "--sec-ink": "#14214f",
  "--sec-ink-muted": "#43517f",
  "--sec-dusk": "#263d86",
  "--sec-dawn": "#c8d7f5",
  "--sec-sky": "#7c9ae6",
  "--sec-morning": "#e6eefc",
  "--sec-day": "#fff8ee",
  "--sec-line-dark": "#4660ac",
  "--sec-line": "#9fb2dd",
  "--font-display": afacad.style.fontFamily,
  "--font-body": afacad.style.fontFamily,
} as CSSProperties;

const STAIRS = [
  [
    "The day before",
    "We send you a two-hour window. Tuesday to Saturday, up to 25 miles from the shop.",
  ],
  ["At the door", "Two of us ring the bell and put covers over our shoes."],
  [
    "Up the stairs",
    "We carry the bed to the bedroom, whichever floor that is, and lay it on your frame.",
  ],
  [
    "Down again",
    "The wrapping goes with us. So does your old mattress, for £25, to be taken apart for recycling.",
  ],
];

const CARE = [
  ["Every morning", "Fold the duvet back and let the bed air for twenty minutes."],
  [
    "Every month, for the first three",
    "Turn it so the head end becomes the foot end. Do not flip it, the top is the top.",
  ],
  ["Twice a year after that", "Turn it again. When the clocks change is easy to remember."],
  [
    "When something spills",
    "Dab with a damp cloth and cold water, then let it dry. Never soak it.",
  ],
];

export default function MattressShopPage() {
  return (
    <ShopProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Evenfall Beds
          </a>
          <nav aria-label="Main">
            <a href="#beds">Beds</a>
            <a href="#prices">Prices</a>
            <a href="#trial">Trial</a>
            <a href="#care">Care</a>
          </nav>
          <p>Tue to Fri 10 to 6, Sat 9 to 5</p>
          <a className={s.headBook} href="#visit">
            Book the quiet room
          </a>
        </header>

        <main>
          <Hero />
          <Beds />
          <Prices />
          <Trial />

          <section className={s.delivery} aria-labelledby="ms-delivery">
            <h2 id="ms-delivery">To the bedroom, not to the kerb</h2>
            <ol>
              {STAIRS.map(([title, text]) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </section>

          <Visit />

          <section className={s.care} id="care" aria-labelledby="ms-care">
            <h2 id="ms-care">Looking after it</h2>
            <dl>
              {CARE.map(([when, what]) => (
                <div key={when}>
                  <dt>{when}</dt>
                  <dd>{what}</dd>
                </div>
              ))}
            </dl>
          </section>
        </main>

        <footer className={s.footer}>
          <p className={s.address}>
            14 Lamplighter Hill
            <br />
            Ambleforge
          </p>
          <div>
            <p>
              Tuesday to Friday, 10:00 to 18:00
              <br />
              Saturday, 9:00 to 17:00
              <br />
              Sunday and Monday, asleep
            </p>
            <p>
              <a href="tel:+441632960852">01632 960852</a>
              <a href="mailto:hello@evenfall.example">hello@evenfall.example</a>
            </p>
          </div>
          <p className={s.small}>
            Our firmness advice is about comfort, not medicine. If your back hurts, ask a doctor or
            physiotherapist first.
          </p>
        </footer>
        <Dock />
      </div>
    </ShopProvider>
  );
}
