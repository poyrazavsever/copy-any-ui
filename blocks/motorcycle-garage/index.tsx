import { Barlow, Oxanium } from "next/font/google";
import type { CSSProperties } from "react";
import { Booking } from "./booking";
import { PHONE, PHONE_LINK } from "./garage";
import { GarageProvider } from "./garage-context";
import { Dock, Hero } from "./hero";
import s from "./motorcycle-garage.module.css";
import { Bench, Storage, Used, VanRun } from "./services";

const display = Oxanium({ subsets: ["latin"], weight: ["500", "600", "700"] });
const body = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--page-bg": "#25303d",
  "--page-fg": "#f5eedc",
  "--page-muted": "#b3bdc6",
  "--page-accent": "#d5f02f",
  "--page-accent-fg": "#1e2833",
  "--page-line": "#53606e",
  "--page-cream": "#f5eedc",
  "--page-ink": "#1e2833",
  "--page-ink-muted": "#4a5561",
  "--page-ink-line": "#c4bfb1",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const STEPS = [
  [0, "Wheels out"],
  [10, "Old tyres off, rims cleaned"],
  [20, "New tyres and valves on"],
  [35, "Balanced"],
  [45, "Back in, bolts to the book"],
] as const;

const SIZES = [
  ["Front", "120/70 ZR17", "£124"],
  ["Rear", "160/60 ZR17", "£152"],
  ["Rear", "180/55 ZR17", "£164"],
  ["Rear", "190/55 ZR17", "£172"],
];

const HOURS = [
  ["Tuesday to Friday", "8:00 to 17:30"],
  ["Saturday", "8:00 to 13:00"],
  ["Sunday and Monday", "Closed"],
];

const MINUTES = Array.from({ length: 60 }, (_, i) => i);

export default function MotorcycleGaragePage() {
  return (
    <GarageProvider>
      <div className={s.root} style={theme}>
        <div id="top" className={s.first}>
          <header className={s.header}>
            <a className={s.brand} href="#top">
              Neutral
            </a>
            <nav aria-label="Main">
              <a href="#tyres">Tyres</a>
              <a href="#bench">Bench</a>
              <a href="#van">Van</a>
              <a href="#storage">Storage</a>
              <a href="#bikes">Bikes</a>
              <a href="#hours">Hours</a>
            </nav>
            <a className={s.call} href={PHONE_LINK}>
              {PHONE}
            </a>
          </header>
          <Hero />
        </div>

        <main>
          <Booking />

          <section className={s.tyres} id="tyres" aria-labelledby="tyres-title">
            <svg viewBox="-250 -250 500 500" aria-hidden="true">
              <circle r="246" />
              <circle r="164" />
              {MINUTES.map((m) => (
                <path
                  key={m}
                  data-on={m < 45 || undefined}
                  transform={`rotate(${m * 6 + 3})`}
                  d="M-7 -236L7 -218V-196L-7 -178"
                />
              ))}
              <text y="22">45</text>
              <text y="66">minutes</text>
            </svg>
            <div>
              <h2 id="tyres-title">Tyres while you wait</h2>
              <p className={s.lede}>
                Ride in before four, no booking for tyres. There is a stove, a kettle and a window
                on the workshop.
              </p>
              <ol className={s.steps}>
                {STEPS.map(([at, what]) => (
                  <li key={at}>
                    <b>{at}</b>
                    <span>{what}</span>
                  </li>
                ))}
              </ol>
              <table className={s.sizes}>
                <caption>Fitted, balanced, old tyre taken away</caption>
                <tbody>
                  {SIZES.map(([end, size, price]) => (
                    <tr key={size}>
                      <th scope="row">{end}</th>
                      <td>{size}</td>
                      <td>{price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <Bench />
          <VanRun />
          <Storage />
          <Used />
        </main>

        <footer className={s.footer} id="hours">
          <h2>Find the door</h2>
          <address>
            Neutral Motorcycles
            <br />
            Unit 5, Ropewalk Sidings, Oxmere
            <br />
            Ride through the arch, park on the left
          </address>
          <dl>
            {HOURS.map(([days, open]) => (
              <div key={days}>
                <dt>{days}</dt>
                <dd>{open}</dd>
              </div>
            ))}
          </dl>
          <p>
            <a href={PHONE_LINK}>{PHONE}</a>
            <a href="mailto:bench@neutral.example">bench@neutral.example</a>
          </p>
        </footer>
        <Dock />
      </div>
    </GarageProvider>
  );
}
