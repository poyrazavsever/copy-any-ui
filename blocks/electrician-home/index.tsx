import { Phone } from "lucide-react";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./electrician-home.module.css";
import { FuseBox } from "./fuse-box";
import { CHECK, JOBS, PHONE, pounds, TEL } from "./prices";
import { Quote } from "./quote";
import { Wrong } from "./wrong";

const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"] });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"] });

const theme = {
  "--sec-bg": "#f3f4f1",
  "--sec-fg": "#24282e",
  "--sec-muted": "#575e68",
  "--sec-accent": "#0b47ff",
  "--sec-accent-fg": "#ffffff",
  "--sec-line": "#cdd1cf",
  "--sec-field": "#868d96",
  "--sec-sheet": "#ffffff",
  "--sec-dark": "#24282e",
  "--sec-dark-fg": "#f3f4f1",
  "--sec-dark-muted": "#b4bac2",
  "--sec-dark-line": "#4a505a",
  "--sec-error": "#b3261e",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
  "--font-mono": mono.style.fontFamily,
} as CSSProperties;

const TESTS = [
  ["A good look", "Damage, heat marks, loose covers and old wiring, before any meter comes out."],
  ["Earth", "Every metal part that needs an earth has one, all the way back to the fuse box."],
  ["Insulation", "The cable sleeves still keep the current in. We want 1 megohm or more."],
  ["Polarity", "Live and neutral are the right way round at every point we test."],
  ["Fault loop", "In a fault, enough current flows to trip the breaker quickly."],
  ["Safety switch", "A 30 mA RCD has to cut the power within 300 milliseconds."],
];

const CODES = [
  ["C1", "Danger now. We make it safe before we leave."],
  ["C2", "Could become dangerous. Needs repair soon."],
  ["C3", "No danger, but it could be better."],
  ["FI", "We need to look further to be sure."],
];

const NEAR = ["Brackenby", "Low Carrow", "Thorpe Wick", "Cawley", "Mill End", "Sandholme"];
const FAR = ["Great Orrin", "Fell Bridge", "Netherby Moor"];

/** A name of two words never breaks over two lines. */
const towns = (names: string[]) => `${names.join(", ").replace(/(\w) (\w)/g, "$1\u00a0$2")}.`;

const HOURS = [
  ["Monday to Friday", "7:30 to 18:00"],
  ["Saturday", "8:00 to 13:00"],
  ["Sunday", "Closed"],
];

export default function ElectricianHomePage() {
  return (
    <div className={s.root} style={theme} id="top">
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Haddow Electrical
        </a>
        <nav aria-label="Main">
          <a href="#wrong">Faults</a>
          <a href="#prices">Prices</a>
          <a href="#check">Safety check</a>
          <a href="#quote">Quote</a>
          <a href="#area">Area</a>
        </nav>
      </header>

      <main>
        <FuseBox />
        <Wrong />

        <section className={s.first} aria-labelledby="first-title">
          <h2 id="first-title">Two numbers that come before ours</h2>
          <div>
            <a href="tel:999" aria-label="Call 999">
              999
            </a>
            <p>
              <b>Smoke, flames or a burning smell.</b> Get everyone out, stay out and call.
            </p>
            <p>
              <b>Somebody is getting a shock.</b> Do not touch them. Switch off the main switch if
              you can reach it safely, then call.
            </p>
          </div>
          <div>
            <a href="tel:105" aria-label="Call 105">
              105
            </a>
            <p>
              <b>The whole street is dark.</b> That is a power cut. The call is free and goes to
              your local network.
            </p>
          </div>
        </section>

        <section className={s.prices} id="prices" aria-labelledby="prices-title">
          <div>
            <h2 id="prices-title">Ten jobs, ten prices</h2>
            <p>
              Parts, VAT and local travel are in. If a job turns out bigger, we stop and ask first.
            </p>
          </div>
          <table>
            <caption className={s.hidden}>Fixed prices for the ten usual jobs</caption>
            <thead className={s.hidden}>
              <tr>
                <th scope="col">Job</th>
                <th scope="col">Time</th>
                <th scope="col">Price</th>
              </tr>
            </thead>
            <tbody>
              {JOBS.map((j) => (
                <tr key={j.id}>
                  <th scope="row">
                    {j.name}
                    <span>{j.note}</span>
                  </th>
                  <td>{j.time}</td>
                  <td>{pounds(j.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className={s.check} id="check" aria-labelledby="check-title">
          <div className={s.checkHead}>
            <h2 id="check-title">
              The safety check, <span>{pounds(CHECK)}</span>
            </h2>
            <p>
              For a home with up to ten circuits. It takes three to four hours and the power is off
              for part of it. You get the full report, called an EICR, by email.
            </p>
          </div>
          <dl className={s.tests}>
            {TESTS.map(([what, why]) => (
              <div key={what}>
                <dt>{what}</dt>
                <dd>{why}</dd>
              </div>
            ))}
          </dl>
          <h3>What the report may say</h3>
          <dl className={s.codes}>
            {CODES.map(([code, what]) => (
              <div key={code}>
                <dt>{code}</dt>
                <dd>{what}</dd>
              </div>
            ))}
          </dl>
          <p className={s.law}>
            Your own home: every ten years is the usual advice. Rented out in England: at least
            every five years, by law.
          </p>
        </section>

        <Quote />

        <section className={s.area} id="area" aria-labelledby="area-title">
          <h2 id="area-title">Where we drive</h2>
          <p className={s.towns}>
            {towns(NEAR)} <span>For £15 more: {towns(FAR)}</span>
          </p>
          <div className={s.desk}>
            <p>
              Mina and Callum Haddow, two electricians and one van. Whoever answers the phone is the
              one who comes.
            </p>
            <dl>
              {HOURS.map(([day, time]) => (
                <div key={day}>
                  <dt>{day}</dt>
                  <dd>{time}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <a className={s.number} href={TEL}>
          {PHONE}
        </a>
        <p>Haddow Electrical, 9 Pewter Street, Brackenby</p>
        <a href="mailto:hello@haddow.example">hello@haddow.example</a>
        <a href="#top">Back to top</a>
      </footer>

      <div className={s.dock}>
        <a href={TEL}>
          <Phone aria-hidden="true" />
          Call us
        </a>
        <a href="#quote">Quote</a>
      </div>
    </div>
  );
}
