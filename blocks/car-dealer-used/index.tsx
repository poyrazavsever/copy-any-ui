import { Roboto_Flex } from "next/font/google";
import type { CSSProperties } from "react";
import { Booking } from "./booking";
import s from "./car-dealer-used.module.css";
import { CarDefs } from "./car-view";
import { CARS, CHECKS, pounds } from "./cars";
import { Compare } from "./compare";
import { Costs } from "./costs";
import { List } from "./list";
import { PartExchange } from "./part-exchange";
import { Yard } from "./yard";
import { YardProvider } from "./yard-context";

const flex = Roboto_Flex({ subsets: ["latin"], axes: ["wdth"] });

const theme = {
  "--sec-bg": "#d2dde7",
  "--sec-fg": "#1b2a37",
  "--sec-muted": "#425463",
  "--sec-accent": "#d5361c",
  "--sec-accent-fg": "#ffffff",
  "--sec-sheet": "#ffffff",
  "--sec-ground": "#b2c3d1",
  "--sec-line": "#c6d1da",
  "--font-display": flex.style.fontFamily,
  "--font-body": flex.style.fontFamily,
} as CSSProperties;

const faults = CARS.flatMap((c) => c.faults);

export default function CarDealerUsedPage() {
  return (
    <YardProvider>
      <div className={s.root} style={theme} id="top">
        <CarDefs />
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Warts &amp; All
          </a>
          <nav aria-label="Main">
            <a href="#cars">Cars</a>
            <a href="#costs">Monthly cost</a>
            <a href="#swap">Part exchange</a>
            <a href="#visit">Find us</a>
          </nav>
          <a className={s.phone} href="tel:+441632960397">
            01632 960397
          </a>
          <a className={s.solid} href="#drive">
            Test drive
          </a>
        </header>

        <main>
          <section className={s.hero} aria-labelledby="hero-title">
            <div className={s.opening}>
              <h1 id="hero-title">
                One owner,
                <br />
                one dent
                <i aria-hidden="true" />
              </h1>
              <p>
                Twelve used cars in Stennick, from {pounds(CARS[0].price)}. We tell you what is
                wrong with each one before you ask. Open Tuesday to Saturday, 9:00 to 17:30.
              </p>
            </div>
            <Yard />
          </section>

          <List />
          <Compare />
          <Costs />
          <PartExchange />

          <section className={s.checks} aria-labelledby="checks-title">
            <h2 id="checks-title">Sixty checks on every car</h2>
            <p>
              One mark for each check. The {faults.length} red ones are the faults we found on these
              twelve cars, and all of them are in the list above.
            </p>
            <ul>
              {CHECKS.map((c) => {
                const found = faults.filter((f) => f.area === c.area).length;
                return (
                  <li key={c.area} style={{ "--points": c.points } as CSSProperties}>
                    <span className={s.marks} aria-hidden="true">
                      {Array.from({ length: c.points }, (_, i) => `${c.area}-${i}`).map((id, i) => (
                        <i key={id} data-found={i < found ? "" : undefined} />
                      ))}
                    </span>
                    <b>{c.points}</b>
                    <h3>{c.name}</h3>
                    <p>{c.text}</p>
                    <p className={s.found}>
                      {found} {found === 1 ? "fault" : "faults"} found
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>

          <Booking />
        </main>

        <footer className={s.footer} id="visit">
          <address>
            Warts &amp; All Used Cars
            <br />
            The Old Coach Yard, Haul Road, Stennick
          </address>
          <dl>
            <div>
              <dt>Tuesday to Saturday</dt>
              <dd>9:00 to 17:30</dd>
            </div>
            <div>
              <dt>Sunday and Monday</dt>
              <dd>Closed, we are under a car</dd>
            </div>
          </dl>
          <p>
            <a href="tel:+441632960397">01632 960397</a>
            <a href="mailto:yard@wartsandall.example">yard@wartsandall.example</a>
          </p>
        </footer>
      </div>
    </YardProvider>
  );
}
