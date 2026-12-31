import { Red_Hat_Display } from "next/font/google";
import type { CSSProperties } from "react";
import { Bike } from "./bike";
import { Details } from "./details";
import s from "./e-bike.module.css";
import { LEASE_FEE, PRICE, pounds } from "./facts";
import { Fit } from "./fit";
import { Price } from "./price";
import { Range } from "./range";
import { Ride } from "./ride";
import { Showroom, Swatches } from "./store";

const face = Red_Hat_Display({ subsets: ["latin"], weight: ["500", "700", "900"] });

const theme = {
  "--page-bg": "#d5e6f2",
  "--page-fg": "#22282e",
  "--page-muted": "#4a5661",
  "--page-accent": "#cf1c14",
  "--page-accent-fg": "#ffffff",
  "--page-sheet": "#ffffff",
  "--page-mist": "#eaf2f8",
  "--page-line": "#b4c6d4",
  "--page-graphite": "#3a4249",
  "--page-chalk": "#eceeed",
  "--page-harbour": "#1f5c8c",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

const MEASURES = [
  ["For riders of", "150 to 164 cm", "165 to 180 cm", "181 to 198 cm"],
  ["Weight with battery", "22.6 kg", "23.1 kg", "23.7 kg"],
  ["Seat tube", "39 cm", "44 cm", "50 cm"],
  ["Head tube", "14 cm", "17 cm", "21 cm"],
];

const SAME = [
  ["Length, tyre to tyre", "182 cm"],
  ["Rider and bags, at most", "130 kg"],
  ["Motor", "250 W, helps to 25 km/h"],
  ["Battery", "500 Wh, 2.9 kg"],
  ["Gears", "8, inside the hub"],
  ["Brakes", "Hydraulic discs"],
];

export default function EBikePage() {
  return (
    <div className={s.root} style={theme} id="top">
      <Showroom>
        <header className={s.header}>
          <a href="#top" className={s.brand}>
            Ostrey
          </a>
          <nav aria-label="Main">
            <a href="#fit">Size</a>
            <a href="#range">Range</a>
            <a href="#price">Price</a>
          </nav>
          <a href="#ride" className={s.button}>
            Test ride
          </a>
        </header>
        <main>
          <section className={s.hero}>
            <div className={s.heroText}>
              <h1>
                Up the hill, <br />
                sitting down
              </h1>
              <p>
                The Ostrey One is a step-through electric bike for people with shopping, a hill and
                somewhere to be.
              </p>
              <p className={s.from}>
                <b>{pounds(PRICE)}</b> or {pounds((PRICE + LEASE_FEE) / 24)} a month for 24 months
              </p>
              <Swatches name="hero-paint" />
            </div>
            <div className={s.hill}>
              <div className={s.rider}>
                <svg
                  viewBox="-375 -800 1870 1157"
                  className={s.bike}
                  role="img"
                  aria-label="Drawing of a step-through electric bike seen from the side: low frame, battery in the big tube, rack over the rear wheel"
                >
                  <Bike />
                </svg>
              </div>
            </div>
          </section>

          <Fit />
          <Details />
          <Range />

          <section className={s.sheet} aria-labelledby="sheet-title">
            <h2 id="sheet-title">Weights and measures</h2>
            <table>
              <thead>
                <tr>
                  <td />
                  <th scope="col">S</th>
                  <th scope="col">M</th>
                  <th scope="col">L</th>
                </tr>
              </thead>
              <tbody>
                {MEASURES.map(([name, ...cells]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    {cells.map((c) => (
                      <td key={c}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <dl>
              {SAME.map(([name, value]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <Price />

          <section className={s.service} aria-labelledby="service-title">
            <h2 id="service-title">We look after it</h2>
            <ol>
              <li>
                <b>300 km</b>
                <h3>First service</h3>
                <p>New cables stretch and bolts settle. We put that right, and it is included.</p>
              </li>
              <li>
                <b>2,000 km</b>
                <h3>Yearly service</h3>
                <p>Chain, brakes, tyres and a battery check with a printed result. {pounds(65)}.</p>
              </li>
              <li>
                <b>Any time</b>
                <h3>Flat tyre</h3>
                <p>Bring it before noon and ride home the same day. {pounds(18)} with the tube.</p>
              </li>
            </ol>
          </section>

          <Ride />
        </main>
        <footer className={s.footer}>
          <p>
            <b>Ostrey</b>
          </p>
          <p>4 Beacon Rise, Keldwick. Thursday to Sunday, 10:00 to 17:00</p>
          <p>
            <a href="mailto:hello@ostrey.example">hello@ostrey.example</a>
            <a href="tel:+441632960152">01632 960152</a>
          </p>
        </footer>
      </Showroom>
    </div>
  );
}
