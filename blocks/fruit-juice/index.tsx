import { Dela_Gothic_One, Lexend_Deca } from "next/font/google";
import type { CSSProperties } from "react";
import { JuiceBar } from "./bar";
import { Catering } from "./catering";
import s from "./fruit-juice.module.css";
import { FruitHalf, FruitSheet } from "./fruits";
import { FRUIT, LITRE, MORNING, pounds, SIZES, sizeOf, TOAST } from "./juice";
import { Mixer } from "./mixer";
import { Wall } from "./wall";

const display = Dela_Gothic_One({ subsets: ["latin"], weight: "400" });
const body = Lexend_Deca({ subsets: ["latin"], weight: ["400", "600"] });

/** The four --mix colours are worked out from the glass in bar.tsx. */
const theme = {
  "--page-bg": "var(--mix-bg)",
  "--page-fg": "var(--mix-fg)",
  "--page-muted": "var(--mix-deep)",
  "--page-accent": "var(--mix-fg)",
  "--page-accent-fg": "var(--mix-bg)",
  "--page-pale": "var(--mix-pale)",
  "--page-deep": "var(--mix-deep)",
  "--page-sheet": "#ffffff",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const HOURS = [
  ["Monday", "7:00 to 18:30", "Closed"],
  ["Tuesday to Friday", "7:00 to 18:30", "10:00 to 17:00"],
  ["Saturday", "8:00 to 16:00", "9:00 to 17:00"],
  ["Sunday", "Closed", "9:00 to 17:00"],
];

const VAN = ["Monday", "Wednesday", "Friday"] as const;
const DATE = { Monday: "8 June", Wednesday: "10 June", Friday: "12 June" };

const SHORT = SIZES[0].ml;
const sugar = FRUIT.map((f) => ({ ...f, grams: Math.round((f.sugars * SHORT) / 100) })).sort(
  (a, b) => a.sugars - b.sugars,
);

export default function FruitJuicePage() {
  const usual = sizeOf("regular").pence + TOAST;
  return (
    <JuiceBar theme={theme}>
      <FruitSheet />
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Loud Pulp
        </a>
        <nav aria-label="Page">
          <a href="#mixes">Mixes</a>
          <a href="#kiosks">Kiosks</a>
          <a href="#bottles">Bottles</a>
        </nav>
      </header>

      <main>
        <Mixer />

        <section className={s.mixes} id="mixes" aria-labelledby="mixes-title">
          <div className={s.mixesHead}>
            <h2 id="mixes-title">Seven is free</h2>
            <p>
              Eight house mixes, and one number we never fill. Tap a stripe to pour it. Every mix
              costs the same:{" "}
              {SIZES.map((x) => `${x.name.toLowerCase()} ${pounds(x.pence)}`).join(", ")}.
            </p>
          </div>
          <Wall />
        </section>

        <section className={s.morning} aria-labelledby="morning-title">
          <h2 id="morning-title">Before ten</h2>
          <p>
            Any regular juice and two slices of buttered toast for {pounds(MORNING)}. Monday to
            Friday at the station kiosk.
          </p>
          <div className={s.day}>
            <div className={s.deal}>
              <b>{pounds(MORNING)}</b>
              <span>7:00</span>
            </div>
            <div className={s.rest}>
              <b>{pounds(usual)}</b>
              <span>10:00</span>
              <span>18:30</span>
            </div>
          </div>
        </section>

        <section className={s.kiosks} id="kiosks" aria-labelledby="kiosks-title">
          <h2 id="kiosks-title">Two kiosks</h2>
          <table>
            <thead>
              <tr>
                <td />
                <th scope="col">
                  Brindlecote station
                  <span>Platform 1, by the footbridge</span>
                </th>
                <th scope="col">
                  Tenter Park
                  <span>Ferrier Road gate, by the bandstand</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {HOURS.map(([day, station, park]) => (
                <tr key={day}>
                  <th scope="row">{day}</th>
                  <td data-place="Station">{station}</td>
                  <td data-place="Park">{park}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className={s.market} aria-labelledby="market-title">
          <div className={s.marketHead}>
            <h2 id="market-title">Off the van</h2>
            <p>
              We buy at the wholesale market three mornings a week. This is what came back in the
              week of 8 June.
            </p>
          </div>
          <div className={s.van}>
            {VAN.map((day) => (
              <div key={day}>
                <h3>
                  {day} <span>{DATE[day]}</span>
                </h3>
                <ul>
                  {FRUIT.filter((f) => f.day === day).map((f) => (
                    <li key={f.key}>
                      <FruitHalf name={f.key} />
                      <p>
                        <b>{f.key === "watermelon" ? "Watermelon" : f.name}</b>
                        {f.key === "watermelon" ? "Seeded" : f.variety}, {f.from}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className={s.sugar} aria-labelledby="sugar-title">
          <div className={s.sugarText}>
            <h2 id="sugar-title">No sugar added</h2>
            <p>
              <b>That does not mean no sugar.</b> Juice contains naturally occurring sugars. The
              chart shows roughly how much is in a short glass of each, {SHORT} ml.
            </p>
            <p>
              Fruit and vegetables go in, nothing else does. No syrup, no concentrate, no water.
              Yoghurt only when you ask for it.
            </p>
            <p>
              UK health advice is to keep juice and smoothies to {SHORT} ml a day in total. That is
              why our short is the size it is.
            </p>
          </div>
          <dl className={s.bars}>
            {sugar.map((f) => (
              <div key={f.key}>
                <dt>{f.name}</dt>
                <dd>
                  <i style={{ width: `${(f.sugars / 10) * 100}%`, background: f.juice }} />
                  <span>{f.grams} g</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={s.bottles} id="bottles" aria-labelledby="bottles-title">
          <div className={s.bottlesHead}>
            <h2 id="bottles-title">By the litre</h2>
            <p>
              For meetings, weddings and sports days. {pounds(LITRE)} a bottle, pressed that morning
              and brought to you cold, anywhere in Brindlecote. Order by noon the day before.
            </p>
          </div>
          <Catering />
        </section>
      </main>

      <footer className={s.footer}>
        <p>Loud Pulp, Brindlecote</p>
        <p>
          <a href="tel:+441632960956">01632 960956</a>
          <a href="mailto:hello@loudpulp.example">hello@loudpulp.example</a>
        </p>
        <p>Allergies? Ask us first. All fruit is cut on the same boards, and we use milk.</p>
      </footer>
    </JuiceBar>
  );
}
