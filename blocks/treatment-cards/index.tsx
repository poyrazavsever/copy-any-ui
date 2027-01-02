import { Hedvig_Letters_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Panels } from "./panels";
import s from "./treatment-cards.module.css";

const font = Hedvig_Letters_Sans({ subsets: ["latin"], weight: "400" });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#0c3a40",
  "--sec-muted": "#48676a",
  "--sec-accent": "#ffb37c",
  "--sec-accent-fg": "#0c3a40",
  "--tone-1": "#e4efec",
  "--tone-2": "#c3dcd8",
  "--tone-3": "#94c1bd",
  "--tone-4": "#23747a",
  "--tone-5": "#0d474e",
  "--on-light": "#0c3a40",
  "--on-deep": "#ffffff",
  "--font-display": font.style.fontFamily,
  "--font-body": font.style.fontFamily,
} as CSSProperties;

export default function TreatmentCardsSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="treatment-cards-title">
      <header className={s.intro}>
        <h2 id="treatment-cards-title">Where does it pull?</h2>
        <p>
          Five treatments at Softwater Practice, each given by a physiotherapist or a massage
          therapist. Choose the place that bothers you.
        </p>
      </header>
      <Panels />
    </section>
  );
}
