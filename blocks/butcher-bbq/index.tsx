import { Hind, Rowdies } from "next/font/google";
import type { CSSProperties } from "react";
import { ArtDefs } from "./art";
import s from "./butcher-bbq.module.css";
import { Evening } from "./evening";
import { Grill } from "./grill";
import { OrderProvider, Total } from "./order";
import { Controls, Sheet } from "./planner";
import { Fuel, Marinades } from "./shelf";

const display = Rowdies({ subsets: ["latin"], weight: ["400", "700"] });
const body = Hind({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#da171c",
  "--sec-fg": "#ffffff",
  "--sec-muted": "#6d473c",
  "--sec-accent": "#f6b71d",
  "--sec-accent-fg": "#26110b",
  "--sec-ink": "#26110b",
  "--sec-paper": "#ffffff",
  "--sec-line": "#e6d8d2",
  "--sec-deep": "#b80f14",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const HEAT = [
  {
    what: "Chicken, any cut",
    temp: "75 °C",
    hold: "for 30 seconds",
    look: "Juices run clear and nothing is pink at the bone.",
  },
  {
    what: "Burgers, sausages, all mince",
    temp: "75 °C",
    hold: "for 30 seconds",
    look: "No pink left inside, not in lamb or beef either.",
  },
  {
    what: "Pork",
    temp: "75 °C",
    hold: "for 30 seconds",
    look: "Or hold 70 °C for 2 minutes. That is just as safe, and juicier.",
  },
  {
    what: "Whole steaks and lamb cutlets",
    temp: "63 °C",
    hold: "then rest 3 minutes",
    look: "Brown every side. For small children, older or pregnant guests go to 75 °C.",
  },
];

const HOURS = [
  ["Monday", "Closed"],
  ["Tuesday", "8:00 to 18:00"],
  ["Wednesday", "8:00 to 18:00"],
  ["Thursday", "8:00 to 18:00"],
  ["Friday", "8:00 to 18:00"],
  ["Saturday", "7:30 to 13:00"],
  ["Sunday", "Closed"],
];

const BLADES = [
  ["Kitchen knife", "£5.00"],
  ["Bread knife", "£7.00"],
  ["Cleaver", "£7.00"],
  ["Scissors", "£6.00"],
];

export default function ButcherBbqPage() {
  return (
    <OrderProvider>
      <div className={s.root} style={theme} id="top">
        <ArtDefs />
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Varga
          </a>
          <nav aria-label="Page">
            <a href="#planner">Timing</a>
            <a href="#heat">Temperatures</a>
            <a href="#charcoal">Charcoal</a>
            <a href="#knives">Knives</a>
            <a href="#hours">Hours</a>
          </nav>
          <a className={s.toOrder} href="#order">
            Order <Total />
          </a>
        </header>

        <main>
          <section className={s.hero} aria-labelledby="hero-title">
            <div className={s.intro}>
              <h1 id="hero-title">Fire on Saturday</h1>
              <p>
                Varga is the butcher at 8 Flint Hill, Dunmarsh. Say who is coming and we pack the
                barbecue, ready to collect before Saturday noon.
              </p>
            </div>
            <Grill />
            <Controls />
            <Sheet />
          </section>

          <Evening />

          <section className={s.heat} id="heat" aria-labelledby="heat-title">
            <div className={s.heatHead}>
              <h2 id="heat-title">Hot in the middle</h2>
              <p>
                Push the thermometer into the thickest part, away from the bone. Keep raw meat below
                5 °C until it goes on, and never put cooked food back on the raw plate.
              </p>
            </div>
            <table>
              <thead className={s.hidden}>
                <tr>
                  <th scope="col">Meat</th>
                  <th scope="col">Core temperature</th>
                  <th scope="col">What to look for</th>
                </tr>
              </thead>
              <tbody>
                {HEAT.map((h) => (
                  <tr key={h.what}>
                    <th scope="row">{h.what}</th>
                    <td>
                      <b>{h.temp}</b> {h.hold}
                    </td>
                    <td>{h.look}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <Marinades />
          <Fuel />

          <section className={s.knives} id="knives" aria-labelledby="knives-title">
            <svg viewBox="0 0 1400 250" aria-hidden="true">
              <path
                d="M0 214C150 196 270 40 560 24H930V206C650 232 260 232 0 214Z"
                className={s.blade}
              />
              <path
                d="M0 214C260 232 650 232 930 206V192C650 214 270 212 26 206Z"
                className={s.edge}
              />
              <path d="M930 18H966V214H930Z" className={s.bolster} />
              <path
                d="M966 28H1290C1352 28 1392 58 1392 98C1392 132 1372 150 1340 148C1290 144 1250 128 1190 128C1110 128 1060 146 966 142Z"
                className={s.grip}
              />
              <circle cx="1040" cy="82" r="11" className={s.rivet} />
              <circle cx="1160" cy="78" r="11" className={s.rivet} />
              <circle cx="1280" cy="82" r="11" className={s.rivet} />
            </svg>
            <div>
              <h2 id="knives-title">Blunt knife?</h2>
              <p>
                Bring it wrapped in a tea towel by Thursday. We sharpen on a wet stone, and it is
                ready when your order is.
              </p>
            </div>
            <dl>
              {BLADES.map(([name, price]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{price}</dd>
                </div>
              ))}
            </dl>
          </section>
        </main>

        <footer className={s.footer} id="hours">
          <div className={s.week}>
            <h2>Open till one on Saturday</h2>
            <dl>
              {HOURS.map(([day, time]) => (
                <div key={day} data-day={day}>
                  <dt>{day}</dt>
                  <dd>{time}</dd>
                </div>
              ))}
            </dl>
          </div>
          <address>
            8 Flint Hill, Dunmarsh
            <a href="tel:+441632960385">01632 960385</a>
            <a href="mailto:shop@varga.example">shop@varga.example</a>
          </address>
        </footer>
      </div>
    </OrderProvider>
  );
}
