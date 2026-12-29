import { Saira_Semi_Condensed } from "next/font/google";
import type { CSSProperties } from "react";
import { Booking } from "./booking";
import { Hero } from "./hero";
import { ShopProvider } from "./shop-context";
import { Tread } from "./tread";
import s from "./tyre-shop.module.css";
import { Tyres } from "./tyres";

const saira = Saira_Semi_Condensed({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const theme = {
  "--page-bg": "#d6d8d6",
  "--page-fg": "#25282b",
  "--page-muted": "#4b4f53",
  "--page-accent": "#ff5313",
  "--page-accent-fg": "#25282b",
  "--page-light": "#eceeec",
  "--page-line": "#a9adab",
  "--page-on-dark": "#f3f4f2",
  "--tyre-wall": "#33373b",
  "--tyre-edge": "#25282b",
  "--tyre-cut": "#16181a",
  "--tyre-mark": "#7b8085",
  "--rim-light": "#f3f4f2",
  "--rim-mid": "#c3c7c6",
  "--rim-dark": "#8d9293",
  "--font-display": saira.style.fontFamily,
  "--font-body": saira.style.fontFamily,
} as CSSProperties;

const REPAIRS = [
  ["Finding the leak", "Free"],
  ["Mend from the inside, plug and patch", "£26"],
  ["New valve and balance", "£9"],
  ["Locking nut off, key lost", "£22"],
  ["Swapping your spare on", "£12"],
];

const HOURS = [
  ["Monday to Friday", "8:00 to 18:00"],
  ["Saturday", "8:00 to 14:00"],
  ["Sunday", "Closed"],
];

export default function TyreShopPage() {
  return (
    <ShopProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Grindle Tyres
          </a>
          <nav aria-label="Main">
            <a href="#tyres">Tyres</a>
            <a href="#tread">Tread check</a>
            <a href="#punctures">Punctures</a>
            <a href="#hours">Hours</a>
          </nav>
          <a className={s.call} href="tel:+441632960526">
            01632 960526
          </a>
          <a className={s.headBook} href="#book">
            Book a slot
          </a>
        </header>

        <main>
          <Hero />
          <Tyres />
          <Tread />
          <Booking />

          <section className={s.punctures} id="punctures" aria-labelledby="punctures-title">
            <h2 id="punctures-title">Picked up a nail?</h2>
            <div className={s.zones}>
              <p>Shoulder: new tyre</p>
              <p>
                <b>Middle: usually mended</b>
                <span>If the hole is small and the tyre was not driven flat.</span>
              </p>
              <p>Shoulder: new tyre</p>
              <svg aria-hidden="true">
                <defs>
                  <pattern id="ts-zone" width="64" height="320" patternUnits="userSpaceOnUse">
                    <rect width="64" height="320" className={s.wall} />
                    <rect y="40" width="64" height="240" className={s.tape} />
                    <g className={s.cutLine}>
                      <path strokeWidth="12" d="M0 108H64M0 212H64" />
                      <path strokeWidth="6" d="M24 0L30 40M30 280L24 320" />
                      <path strokeWidth="4" d="M18 40L34 102M34 218L18 280M22 138L42 182" />
                    </g>
                  </pattern>
                </defs>
                <rect width="100%" height="320" fill="url(#ts-zone)" />
              </svg>
            </div>
            <dl className={s.repairs}>
              {REPAIRS.map(([job, price]) => (
                <div key={job}>
                  <dt>{job}</dt>
                  <dd>{price}</dd>
                </div>
              ))}
            </dl>
            <p className={s.dropIn}>
              No booking for punctures. Drive in, or ring first if the tyre is flat.
            </p>
          </section>

          <section className={s.visit} id="hours" aria-labelledby="hours-title">
            <h2 id="hours-title">Doors up at eight</h2>
            <dl>
              {HOURS.map(([day, time]) => (
                <div key={day}>
                  <dt>{day}</dt>
                  <dd>{time}</dd>
                </div>
              ))}
            </dl>
            <address>
              <a href="tel:+441632960526">01632 960526</a>
              <span>
                Unit 3, Gasworks Road, Hatherwick
                <br />
                Behind the bus depot, orange door
              </span>
              <a href="mailto:bay@grindle.example">bay@grindle.example</a>
            </address>
          </section>
        </main>

        <footer className={s.footer}>
          <p>Grindle Tyres, Hatherwick</p>
          <a href="#top">Back to your size</a>
        </footer>
      </div>
    </ShopProvider>
  );
}
