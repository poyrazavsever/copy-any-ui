import { Saira } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./flight-results.module.css";
import { Results } from "./results";

const saira = Saira({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#dfe7f0",
  "--sec-fg": "#14205a",
  "--sec-muted": "#4a5583",
  "--sec-accent": "#ff6a2b",
  "--sec-accent-fg": "#14205a",
  "--sec-accent-text": "#b43a00",
  "--sec-line": "#c3cfdf",
  "--sec-closed": "#d0dae7",
  "--sec-open": "#f3f7fb",
  "--sec-foot": "#14205a",
  "--sec-foot-fg": "#ffffff",
  "--sec-foot-muted": "#bcc6ea",
  "--font-display": saira.style.fontFamily,
  "--font-body": saira.style.fontFamily,
} as CSSProperties;

export default function FlightResultsPage() {
  return (
    <main className={s.root} style={theme}>
      <Results />
    </main>
  );
}
