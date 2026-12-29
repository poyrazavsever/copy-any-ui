import { Spline_Sans, Spline_Sans_Mono } from "next/font/google";
import type { CSSProperties } from "react";
import { HOLES, PRICES, ZIPS } from "./data";
import { Express } from "./express";
import { Hero } from "./hero";
import { MeasureAtHome } from "./measure";
import { Mending } from "./mending";
import { JobList, SlipForm, SlipLink, SlipProvider } from "./slip";
import s from "./tailor-alterations.module.css";
import { Wedding } from "./wedding";
import { Zip } from "./zip";

const sans = Spline_Sans({ subsets: ["latin"], weight: ["400", "500", "600"] });
const mono = Spline_Sans_Mono({ subsets: ["latin"], weight: ["400", "500"] });

const theme = {
  "--sec-bg": "#a9cbf3",
  "--sec-fg": "#12264a",
  "--sec-muted": "#2d4670",
  "--sec-accent": "#d8102c",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-deep": "#b50a22",
  "--sec-cloth": "#ffffff",
  "--sec-shade": "#dce9f9",
  "--sec-chalk": "#3d7bd0",
  "--sec-line": "rgb(18 38 74 / 0.2)",
  "--sec-warp": "#2b569c",
  "--sec-weft": "#3a6bb8",
  "--sec-warp-red": "#c80d27",
  "--sec-weft-red": "#f0405a",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
  "--font-mono": mono.style.fontFamily,
} as CSSProperties;

export default function TailorAlterationsPage() {
  return (
    <SlipProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Shortly
          </a>
          <nav aria-label="Page">
            <a href="#prices">Prices</a>
            <a href="#express">One hour</a>
            <a href="#mending">Mending</a>
            <a href="#wedding">Wedding</a>
            <a href="#visit">Hours</a>
          </nav>
          <SlipLink />
        </header>
        <main>
          <Hero />

          <section className={s.prices} id="prices" aria-labelledby="prices-title">
            <header>
              <h2 id="prices-title">What it costs</h2>
              <p>
                Tap a line to put it on your slip. Days are working days, Monday to Saturday. The
                pinning is free.
              </p>
            </header>
            <div className={s.groups}>
              {PRICES.map((group) => (
                <div key={group.garment}>
                  <h3>{group.garment}</h3>
                  <JobList jobs={group.jobs} label={group.garment} />
                </div>
              ))}
            </div>
          </section>

          <Express />

          <section className={s.repairs} aria-label="Zips and holes">
            <div>
              <h2>Zips</h2>
              <p>Often only the slider is worn. We try that first.</p>
              <JobList jobs={ZIPS} label="Zips" />
            </div>
            <Zip />
            <div>
              <h2>Holes</h2>
              <p>Please wash it first. We sew clean clothes only.</p>
              <JobList jobs={HOLES} label="Holes" />
            </div>
          </section>

          <Mending />
          <Wedding />
          <MeasureAtHome />

          <section className={s.visit} id="visit" aria-labelledby="visit-title">
            <div>
              <h2 id="visit-title">Come as you are, bring the shoes</h2>
              <dl className={s.hours}>
                <div>
                  <dt>Monday to Friday</dt>
                  <dd>9:00 to 18:00</dd>
                </div>
                <div>
                  <dt>Saturday</dt>
                  <dd>9:00 to 16:00</dd>
                </div>
                <div>
                  <dt>Sunday</dt>
                  <dd>Closed</dd>
                </div>
              </dl>
              <address>
                Shortly Alterations
                <br />
                31 Lathe Street, Osmerley
                <br />
                <a href="tel:+441632960339">01632 960339</a>
                <br />
                <a href="mailto:counter@shortly.example">counter@shortly.example</a>
              </address>
            </div>
            <div id="slip">
              <SlipForm />
            </div>
          </section>
        </main>
        <footer className={s.footer}>
          <p>Not right the first time? Bring it back within a month and we sew it again, free.</p>
          <a href="#top">Back to the pin</a>
        </footer>
      </div>
    </SlipProvider>
  );
}
