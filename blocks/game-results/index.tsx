import { Anybody, Saira } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./game-results.module.css";
import { Results } from "./results";

const display = Anybody({ subsets: ["latin"], axes: ["wdth"], style: "italic" });
const body = Saira({ subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"] });

const theme = {
  "--sec-bg": "#63c8f7",
  "--sec-fg": "#0b2b45",
  "--sec-muted": "#234f70",
  "--sec-accent": "#cb1c2d",
  "--sec-accent-fg": "#fff7e6",
  "--sec-panel": "#fff6e3",
  "--sec-line": "#e5d5b6",
  "--sec-road": "#cfdce3",
  "--sec-ground": "#3cabe4",
  "--sec-box": "#1668a8",
  "--sec-box-light": "#4fa4dd",
  "--sec-box-deep": "#0c4a7c",
  "--sec-cherry": "#dc2333",
  "--sec-cream": "#f8ead0",
  "--sec-green": "#17683f",
  "--sec-brass": "#f0b936",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function GameResultsSection() {
  return (
    <section className={s.root} style={theme} aria-label="Race results">
      <Results />
    </section>
  );
}
