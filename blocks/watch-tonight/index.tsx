import { Anybody, Public_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Library } from "./library";
import s from "./watch-tonight.module.css";

const display = Anybody({ subsets: ["latin"], axes: ["wdth"] });
const body = Public_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#170e1b",
  "--sec-fg": "#f8efdf",
  "--sec-muted": "#c3b3bd",
  "--sec-line": "#4a3a50",
  "--sec-panel": "#231628",
  "--sec-accent": "#ffb53d",
  "--sec-accent-fg": "#1d1120",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function WatchTonightPage() {
  return (
    <div className={s.root} style={theme}>
      <Library />
    </div>
  );
}
