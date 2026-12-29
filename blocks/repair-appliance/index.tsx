import { Inclusive_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { PLACES } from "./data";
import { Diagnose, FaultProvider } from "./diagnose";
import { ErrorText } from "./error-text";
import { FilterSteps } from "./filter-steps";
import s from "./repair-appliance.module.css";
import { Parts, Used } from "./shop";
import { Visit } from "./visit";

const sans = Inclusive_Sans({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#eff4f8",
  "--sec-fg": "#25323d",
  "--sec-muted": "#4c5d6b",
  "--sec-accent": "#cf2e1b",
  "--sec-accent-fg": "#ffffff",
  "--sec-sheet": "#ffffff",
  "--sec-line": "#bccad5",
  "--sec-slate": "#25323d",
  "--sec-on-slate": "#f2f6f9",
  "--sec-soft-on-slate": "#b4c3cf",
  "--sec-accent-on-slate": "#ff8371",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function RepairAppliancePage() {
  return (
    <FaultProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Ottaway Repairs
          </a>
          <nav aria-label="Main">
            <a href="#visit">Visits</a>
            <a href="#used">Used machines</a>
            <a href="#parts">Parts</a>
            <a href="#area">Area and hours</a>
          </nav>
          <a className={s.ring} href="tel:+441632960671">
            01632 960671
          </a>
        </header>

        <main>
          <section className={s.hero} aria-labelledby="ra-title">
            <div className={s.heroText}>
              <h1 id="ra-title">What is it doing?</h1>
              <p>
                Washing machine, dishwasher, fridge, cooker and dryer repairs in Averleigh. Pick
                yours, pick the noise, see the cause and the price.
              </p>
            </div>
            <Diagnose />
          </section>
          <ErrorText />
          <FilterSteps />
          <Visit />
          <Used />
          <Parts />
        </main>

        <footer className={s.area} id="area">
          <h2>Where the van goes</h2>
          <ul className={s.places}>
            {PLACES.map((p) => (
              <li key={p.name}>
                {p.name} <span>{p.minutes} min</span>
              </li>
            ))}
          </ul>
          <p className={s.further}>
            Same fee in all eight. Further out, ring us: up to an hour away we come for £10 more.
          </p>
          <div className={s.contact}>
            <address>
              <b>Ottaway Repairs</b>
              <br />
              14 Pulley Street, Averleigh
              <br />
              <a href="tel:+441632960671">01632 960671</a>
              <a href="mailto:hello@ottaway.example">hello@ottaway.example</a>
            </address>
            <p>
              <b>Counter and phone</b>
              <br />
              Monday to Friday, 7:30 to 5:30
              <br />
              Saturday, 9 to 1
            </p>
            <p>
              <b>We do not work on gas</b>
              <br />
              If you smell gas, open a window, leave the house and ring the gas emergency line from
              outside.
            </p>
          </div>
        </footer>
      </div>
    </FaultProvider>
  );
}
