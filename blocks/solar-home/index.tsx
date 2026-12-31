import { Urbanist } from "next/font/google";
import type { CSSProperties } from "react";
import { Estimate, Prices, Visit } from "./estimate";
import s from "./solar-home.module.css";
import { DayCurve, Hero, RoofProvider } from "./sun-day";

const urbanist = Urbanist({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#ffffff",
  "--page-fg": "#0a3a44",
  "--page-muted": "#466870",
  "--page-line": "#cbdadd",
  "--page-air": "#e6f0f1",
  "--page-deep": "#0a3f4a",
  "--page-deep-fg": "#f1f8f8",
  "--page-deep-muted": "#a9c9cd",
  "--page-accent": "#ffd23f",
  "--page-accent-fg": "#0a3a44",
  "--page-both": "#ff8a2b",
  "--font-display": urbanist.style.fontFamily,
  "--font-body": urbanist.style.fontFamily,
} as CSSProperties;

const parts = [
  {
    name: "Panels",
    where: "On the roof",
    text: "Black, 1.70 by 1.08 metres, 21 kilos each. They sit on rails, a hand above the tiles.",
  },
  {
    name: "Inverter",
    where: "In the loft or garage",
    text: "A box like a small suitcase. It turns the current of the panels into the kind your sockets use.",
  },
  {
    name: "Meter",
    where: "Where it is now",
    text: "It counts both ways, so you are paid for what you do not use. Your supplier fits it.",
  },
  {
    name: "Battery",
    where: "Only if you want one",
    text: "Keeps the afternoon for the evening. You can add it in five years, the cable is already there.",
  },
];

const steps = [
  { from: 1, to: 2, name: "We visit", text: "One hour, roof and fuse box" },
  { from: 2, to: 3, name: "You decide", text: "Drawing and fixed price" },
  { from: 3, to: 7, name: "The grid says yes", text: "We ask, often four weeks, sometimes more" },
  { from: 7, to: 8, name: "Two days of work", text: "Scaffold, rails, panels, power" },
  { from: 8, to: 9, name: "Handover", text: "Test, papers, a cup of tea" },
];

const promises = [
  {
    years: "25",
    what: "The panels",
    text: "The maker writes down how much power they still give after 25 years. If it is less, they replace them.",
  },
  {
    years: "10",
    what: "The inverter",
    text: "It is the part most likely to need changing one day. In the first ten years that costs you nothing.",
  },
  {
    years: "5",
    what: "Our hands",
    text: "Leaks, loose cables, a cracked tile. If we caused it, we come back and put it right.",
  },
];

export default function SolarHomePage() {
  return (
    <RoofProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Noonward
          </a>
          <nav aria-label="Page">
            <a href="#roof">Your roof</a>
            <a href="#prices">Prices</a>
            <a href="#visit">Home visit</a>
          </nav>
        </header>

        <main>
          <Hero />

          <section className={s.roof} id="roof" aria-labelledby="roof-title">
            <Estimate />
          </section>

          <section className={s.curve} aria-labelledby="curve-title">
            <DayCurve />
          </section>

          <section className={s.parts} aria-labelledby="parts-title">
            <h2 id="parts-title">Four things, one cable</h2>
            <ol>
              {parts.map((p) => (
                <li key={p.name}>
                  <h3>{p.name}</h3>
                  <p>{p.where}</p>
                  <p>{p.text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className={s.weeks} aria-labelledby="weeks-title">
            <h2 id="weeks-title">Eight weeks, two noisy days</h2>
            <ol>
              {steps.map((x) => (
                <li
                  key={x.name}
                  style={{ "--from": x.from, "--to": x.to } as CSSProperties}
                  data-us={x.name !== "The grid says yes"}
                >
                  <span>
                    {x.to - x.from > 1 ? `Weeks ${x.from} to ${x.to - 1}` : `Week ${x.from}`}
                  </span>
                  <b>{x.name}</b>
                  <p>{x.text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className={s.pricesBox} id="prices" aria-labelledby="prices-title">
            <h2 id="prices-title">The price with the scaffold in it</h2>
            <Prices />
            <p>
              Fitted, tested and registered, on a tiled roof with up to two floors. The visit may
              change it, and then you hear why.
            </p>
          </section>

          <section className={s.promises} aria-labelledby="promises-title">
            <h2 id="promises-title">What is guaranteed, and by whom</h2>
            <ul>
              {promises.map((p) => (
                <li key={p.what}>
                  <p>
                    <b>{p.years}</b> years
                  </p>
                  <h3>{p.what}</h3>
                  <p>{p.text}</p>
                </li>
              ))}
            </ul>
            <p>Nobody can guarantee the sun, so we do not.</p>
          </section>

          <section className={s.visit} id="visit" aria-labelledby="visit-title">
            {/* biome-ignore lint/performance/noImgElement: plain local webp */}
            <img
              src="/blocks/solar-home/timber-house.webp"
              alt="A modern white house with a timber wall and a garden path under a blue sky"
              width={1000}
              height={839}
              loading="lazy"
            />
            <div>
              <h2 id="visit-title">An hour at your table</h2>
              <Visit />
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <p>Noonward Solar, 11 Larkspur Way, Exeter</p>
          <a href="tel:+441632960847">01632 960847</a>
          <a href="mailto:roof@noonward.example">roof@noonward.example</a>
        </footer>
      </div>
    </RoofProvider>
  );
}
