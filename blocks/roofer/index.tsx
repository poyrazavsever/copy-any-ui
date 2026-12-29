import { Phone } from "lucide-react";
import { Sofia_Sans_Extra_Condensed, Source_Sans_3 } from "next/font/google";
import type { CSSProperties } from "react";
import { Booking } from "./booking";
import { PHONE, PHONE_LINK } from "./data";
import { Emergency } from "./emergency";
import { FiveDays } from "./five-days";
import { Hero } from "./hero";
import { HouseParts } from "./house";
import { Insurer } from "./insurer";
import { Materials } from "./materials";
import { RoofProvider } from "./roof-context";
import s from "./roofer.module.css";
import { Scaffolding } from "./scaffolding";

const display = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], weight: ["700", "800"] });
const body = Source_Sans_3({ subsets: ["latin"], weight: ["400", "600"] });

const theme = {
  "--page-bg": "#ffffff",
  "--page-fg": "#182c3c",
  "--page-muted": "#4b6172",
  "--page-accent": "#ff5c1a",
  "--page-accent-fg": "#14222e",
  "--page-slate": "#4a6780",
  "--page-slate-deep": "#3a546b",
  "--page-pale": "#e3eaf0",
  "--page-line": "#b9c7d3",
  "--page-on-slate": "#ffffff",
  "--page-rain": "#ffffff",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function RooferPage() {
  return (
    <RoofProvider>
      <div className={s.root} style={theme} id="top">
        <HouseParts />
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Highcourse Roofing
          </a>
          <nav aria-label="Page">
            <a href="#insurance">Insurance</a>
            <a href="#materials">Materials</a>
            <a href="#scaffolding">Scaffolding</a>
            <a href="#inspection">Inspection</a>
          </nav>
          <a className={s.phone} href={PHONE_LINK}>
            <Phone aria-hidden />
            {PHONE}
          </a>
        </header>

        <main>
          <Hero />
          <Emergency />
          <Insurer />
          <Materials />
          <FiveDays />
          <Scaffolding />

          <section className={s.promise} aria-labelledby="promise-title">
            <h2 id="promise-title">If it leaks again, we come back for nothing</h2>
            <dl>
              <div>
                <dt>A repair</dt>
                <dd>2 years</dd>
              </div>
              <div>
                <dt>Lead and valleys</dt>
                <dd>10 years</dd>
              </div>
              <div>
                <dt>A whole roof</dt>
                <dd>15 years</dd>
              </div>
            </dl>
            <p>
              In writing, on our work and the materials we fit. It moves with the house if you sell.
              It does not cover new storm damage or changes made by somebody else.
            </p>
          </section>

          <Booking />
        </main>

        <footer className={s.footer}>
          <p>
            <b>Highcourse Roofing</b>
            <br />
            The Slate Yard, Beck Row, Skelderby
          </p>
          <p>
            Office, Monday to Saturday, 7:30 to 17:30
            <br />
            Emergencies, any hour
          </p>
          <p>
            <a href={PHONE_LINK}>{PHONE}</a>
            <br />
            <a href="mailto:office@highcourse.example">office@highcourse.example</a>
          </p>
        </footer>
        <div className={s.dock}>
          <a href={PHONE_LINK}>
            <Phone aria-hidden />
            Call now
          </a>
          <a href="#inspection">Book a look</a>
        </div>
      </div>
    </RoofProvider>
  );
}
