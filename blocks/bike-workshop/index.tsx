import { Encode_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./bike-workshop.module.css";
import { Booking } from "./booking";
import { Courses } from "./courses";
import { FaultFinder } from "./fault";
import { Gears } from "./gears";
import { Hero } from "./hero";
import { Prices } from "./prices";
import { wheels, worst } from "./rim";
import { Truing } from "./truing";
import { Header, Wordmark, WorkshopProvider } from "./workshop";

// Variable on weight and width: wide for the headings, normal for reading.
const font = Encode_Sans({ subsets: ["latin"], axes: ["wdth"] });

const theme = {
  "--page-bg": "#e4e1dc",
  "--page-fg": "#27292c",
  "--page-muted": "#595a5b",
  "--page-accent": "#ff5340",
  "--page-accent-fg": "#1f2124",
  "--page-card": "#f4f2ee",
  "--page-line": "#c5c1ba",
  "--page-mint": "#5fd9b4",
  "--page-mint-light": "#b5f3de",
  "--page-mint-deep": "#2fa585",
  "--page-night": "#27292c",
  "--page-night-fg": "#f4f2ee",
  "--page-night-muted": "#b6b5b1",
  "--page-night-line": "#4b4e52",
  "--page-tyre": "#34373b",
  "--page-steel": "#c3c6c8",
  "--page-steel-light": "#f3f5f5",
  "--page-steel-deep": "#85898d",
  "--font-display": font.style.fontFamily,
  "--font-body": font.style.fontFamily,
} as CSSProperties;

const hours = [
  { days: "Tuesday to Friday", open: "7.30 to 18.30" },
  { days: "Saturday", open: "9.00 to 16.00" },
  { days: "Sunday and Monday", open: "Out riding" },
];

export default function BikeWorkshopPage() {
  return (
    <WorkshopProvider runout={worst(wheels[0].turns)}>
      <div className={s.root} style={theme} id="top">
        <Header />
        <main>
          <Hero />
          <section className={s.prices} id="prices" aria-labelledby="prices-title">
            <h2 id="prices-title">Small jobs, big jobs</h2>
            <Prices />
          </section>
          <FaultFinder />
          <Truing />
          <Gears />
          <Booking />
          <Courses />
          <section className={s.hours} id="hours" aria-labelledby="hours-title">
            <h2 id="hours-title">Come by</h2>
            <dl>
              {hours.map((h) => (
                <div key={h.days}>
                  <dt>{h.days}</dt>
                  <dd>{h.open}</dd>
                </div>
              ))}
            </dl>
            <address>
              3 Canal Row, behind the bakery
              <br />
              <a href="tel:+441632960148">01632 960148</a>
              <br />
              <a href="mailto:bench@runout.example">bench@runout.example</a>
            </address>
          </section>
        </main>
        <footer className={s.footer}>
          <Wordmark />
          <p>Runout is how far a rim strays from straight. Ours stays under 0.2 mm.</p>
          <a href="#top">Back to the bike</a>
        </footer>
      </div>
    </WorkshopProvider>
  );
}
