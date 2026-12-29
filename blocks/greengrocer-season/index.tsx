import { Cabin, Chango } from "next/font/google";
import type { CSSProperties } from "react";
import { ArtDefs } from "./art";
import { BagLink, Dock, ShopProvider } from "./bag";
import { FruitBox } from "./box";
import { Cook } from "./cook";
import s from "./greengrocer-season.module.css";
import { Order } from "./order";
import { Ripe } from "./ripe";
import { Stall } from "./stall";
import { Year } from "./year";

const display = Chango({ subsets: ["latin"], weight: "400" });
const body = Cabin({ subsets: ["latin"], weight: ["400", "600", "700"] });

const theme = {
  "--sec-bg": "#9bd453",
  "--sec-fg": "#351239",
  "--sec-muted": "#53294f",
  "--sec-accent": "#351239",
  "--sec-accent-fg": "#f6fbe9",
  "--sec-pale": "#eff8dc",
  "--sec-tag": "#ffffff",
  "--sec-step": "#52235a",
  "--sec-line": "#c3dc9c",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const HOURS = [
  { days: "Monday", open: "Closed", note: "We are at the farms" },
  { days: "Tuesday to Friday", open: "7:30 to 18:00", note: "New crates on Tuesday and Thursday" },
  { days: "Saturday", open: "7:30 to 18:00", note: "Busy until eleven" },
  { days: "Sunday", open: "9:00 to 13:00", note: "Pickup only, no bike" },
];

export default function GreengrocerSeasonPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <ShopProvider>
        <ArtDefs />
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Eight Crates
          </a>
          <nav aria-label="Page">
            <a href="#tonight">Tonight</a>
            <a href="#box">Fruit box</a>
            <a href="#ripe">Ripeness</a>
            <a href="#year">The year</a>
            <a href="#hours">Hours</a>
          </nav>
          <BagLink />
        </header>
        <main>
          <Stall />
          <Cook />
          <FruitBox />
          <Ripe />
          <Year />
          <Order />
          <section className={s.hours} id="hours" aria-labelledby="hours-title">
            <h2 id="hours-title">Come before the plums go</h2>
            <dl>
              {HOURS.map((h) => (
                <div key={h.days}>
                  <dt>{h.days}</dt>
                  <dd>{h.open}</dd>
                  <dd>{h.note}</dd>
                </div>
              ))}
            </dl>
          </section>
        </main>
        <footer className={s.footer}>
          <address>
            Eight Crates, greengrocer
            <br />5 Damson Steps, Nettlewick
          </address>
          <p>
            <a href="tel:+441632960482">01632 960482</a>
            <a href="mailto:hello@eightcrates.example">hello@eightcrates.example</a>
          </p>
        </footer>
        <Dock />
      </ShopProvider>
    </div>
  );
}
