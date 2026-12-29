import { Kanit } from "next/font/google";
import type { CSSProperties } from "react";
import { Booking } from "./booking";
import { DayRoute } from "./day";
import { Families } from "./families";
import { Help } from "./help";
import { Hero } from "./hero";
import s from "./scooter-rental.module.css";
import { PHONE, PHONE_HREF, price, WHEELS, type Wheels, wheels } from "./shop";
import { TripProvider } from "./trip";
import { Vehicle } from "./vehicles";

const kanit = Kanit({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#10264d",
  "--sec-muted": "#4a5c7c",
  "--sec-accent": "#d5341d",
  "--sec-accent-fg": "#ffffff",
  "--sec-navy": "#10264d",
  "--sec-navy-soft": "#b9c9e2",
  "--sec-navy-line": "#3a5080",
  "--sec-sun": "#ee4128",
  "--sec-sea": "#2bc0bd",
  "--sec-foam": "#a5e8e2",
  "--sec-sky": "#d8f3f1",
  "--sec-sand": "#f6d694",
  "--sec-road": "#fffaf0",
  "--sec-lamp": "#ffd24d",
  "--sec-pine": "#1c8f92",
  "--sec-line": "#cfd8e6",
  "--font-display": kanit.style.fontFamily,
  "--font-body": kanit.style.fontFamily,
} as CSSProperties;

const FRAMES = {
  bike: "var(--sec-sun)",
  ebike: "var(--sec-pine)",
  scooter: "var(--sec-sun)",
};

const ROWS: { name: string; of: (w: Wheels) => string }[] = [
  { name: "An hour", of: (w) => `£${w.hour}` },
  { name: "All day", of: (w) => `£${w.day}` },
  { name: "Seat height", of: (w) => w.seat },
  { name: "Range", of: (w) => w.range },
  { name: "Speed", of: (w) => w.speed },
  { name: "Licence", of: (w) => w.licence },
  { name: "Youngest rider", of: (w) => w.age },
];

const ebike = wheels("ebike");

const WEATHER = [
  {
    sky: "It rains before you leave",
    back: "All of it",
    how: "Change your mind at the counter. No reason needed.",
  },
  {
    sky: "It rains while you are out",
    back: "The hours you did not use",
    how: `An e-bike booked for 4 hours and home after 2 costs £${price(ebike, 2)}, not £${price(ebike, 4)}.`,
  },
  {
    sky: "The wind passes 35 mph",
    back: "All of it",
    how: "We keep everything indoors and ring you by 8:30.",
  },
];

export default function ScooterRentalPage() {
  return (
    <TripProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <div>
            <a className={s.brand} href="#top">
              Out &amp; Back
            </a>
            <nav aria-label="Main">
              <a href="#wheels">Wheels</a>
              <a href="#families">Families</a>
              <a href="#day">Day out</a>
              <a href="#rules">Rules</a>
              <a href="#help">Breakdown</a>
            </nav>
            <p>Every day, 9:00 to 19:30</p>
            <a className={s.headBook} href="#book">
              Book
            </a>
          </div>
        </header>

        <main>
          <Hero />

          <section className={s.compare} id="wheels" aria-labelledby="wheels-title">
            <h2 id="wheels-title">Three ways round the bay</h2>
            <table>
              <thead>
                <tr>
                  <td />
                  {WHEELS.map((w) => (
                    <th key={w.kind} scope="col">
                      <svg viewBox="0 6 120 74" aria-hidden="true">
                        <Vehicle kind={w.kind} frame={FRAMES[w.kind]} />
                      </svg>
                      {w.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.name}>
                    <th scope="row">{r.name}</th>
                    {WHEELS.map((w) => (
                      <td key={w.kind}>{r.of(w)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={s.note}>
              * Bring the licence itself. If you passed your car test on or after 1 February 2001,
              bring a valid CBT certificate too. Not sure? Ring us before you book.
            </p>
          </section>

          <Families />

          <DayRoute />

          <section className={s.rules} id="rules" aria-labelledby="rules-title">
            <h2 id="rules-title">Helmet on, deposit back</h2>
            <div className={s.helmets}>
              <h3>Helmets are free</h3>
              <dl>
                {WHEELS.map((w) => (
                  <div key={w.kind}>
                    <dt>{w.name}</dt>
                    <dd>{w.helmet}</dd>
                  </div>
                ))}
              </dl>
              <p>Sizes from 46 to 64 cm. We fit them with you and wipe them after every ride.</p>
            </div>
            <div className={s.deposits}>
              <h3>Deposits are only held</h3>
              <dl>
                {WHEELS.map((w) => (
                  <div key={w.kind}>
                    <dt>{w.name}</dt>
                    <dd>£{w.deposit}</dd>
                  </div>
                ))}
              </dl>
              <p>
                Held on a card and released when you return. Scratches and punctures are on us. A
                lost lock is £20.
              </p>
            </div>
          </section>

          <Booking />

          <section className={s.weather} aria-labelledby="weather-title">
            <h2 id="weather-title">Rain gives you your money back</h2>
            <dl>
              {WEATHER.map((w) => (
                <div key={w.sky}>
                  <dt>{w.sky}</dt>
                  <dd>
                    <b>{w.back}</b>
                    <span>{w.how}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <Help />
        </main>

        <footer className={s.footer}>
          <p className={s.brand}>Out &amp; Back</p>
          <address>
            2 Slipway Road, Lavick Bay
            <br />
            The red roof at the end of the harbour
          </address>
          <p>
            Every day, 1 May to 31 August
            <br />
            9:00 to 19:30, last wheels back by then
          </p>
          <p>
            <a href={PHONE_HREF}>{PHONE}</a>
            <br />
            <a href="mailto:hello@outandback.example">hello@outandback.example</a>
          </p>
        </footer>
      </div>
    </TripProvider>
  );
}
