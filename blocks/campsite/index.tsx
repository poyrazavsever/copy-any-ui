import { Red_Hat_Text, Solway } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./campsite.module.css";
import { Hero } from "./hero";
import { Nights } from "./nights";
import { Packing } from "./packing";
import { Pitches } from "./pitches";
import { Road } from "./road";
import { grass } from "./scenery";
import { StayProvider } from "./stay";

const display = Solway({ subsets: ["latin"], weight: ["500", "700", "800"] });
const body = Red_Hat_Text({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const theme = {
  "--page-bg": "#fdeee8",
  "--page-fg": "#12382d",
  "--page-muted": "#45635a",
  "--page-accent": "#d93a22",
  "--page-accent-fg": "#ffffff",
  "--page-card": "#ffffff",
  "--page-line": "#e5d3cb",
  "--page-pink": "#f9cdc2",
  "--page-meadow": "#6cbb55",
  "--page-meadow-deep": "#4c9d43",
  "--page-ochre": "#f3b544",
  "--page-petrol": "#0f6b78",
  "--page-night": "#0c2b35",
  "--page-night-soft": "#1b444f",
  "--page-on-night": "#e6f0ea",
  "--page-on-night-soft": "#a9c4c2",
  "--page-lantern": "#ffd27a",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const rules = [
  "Quiet from ten.",
  "Cars sleep at the gate.",
  "Dogs stay on a lead.",
  "Fires go in the bowls.",
  "Leave the grass as it was.",
];

export default function CampsitePage() {
  return (
    <StayProvider>
      <div className={s.root} style={theme} id="top">
        <main>
          <Hero />
          <Pitches />
          <Nights />
          <Packing />
          <section className={s.rules} id="rules" aria-labelledby="rules-title">
            <h2 id="rules-title" className={s.hidden}>
              House rules
            </h2>
            <ul>
              {rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
            <dl>
              <div>
                <dt>Arrive</dt>
                <dd>14:00 to 21:00</dd>
              </div>
              <div>
                <dt>Leave</dt>
                <dd>by 11:00</dd>
              </div>
              <div>
                <dt>Open</dt>
                <dd>1 May to 30 September</dd>
              </div>
            </dl>
            <svg viewBox="0 0 1600 90" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
              <path d={grass(53, 190, 0, 1600, 92, 64)} />
            </svg>
          </section>
          <Road />
        </main>
        <footer className={s.footer}>
          <p>
            Longlight
            <br />
            Shore Lane, Water End, Cumbria
          </p>
          <p>
            <a href="mailto:meadow@longlight.example">meadow@longlight.example</a>
            <a href="tel:+441632960174">01632 960 174</a>
          </p>
          <p>Someone is at the gate from 08:00 to 21:00.</p>
          <a href="#top">Back to the morning</a>
          <p className={s.wordmark} aria-hidden="true">
            Longlight
          </p>
        </footer>
      </div>
    </StayProvider>
  );
}
