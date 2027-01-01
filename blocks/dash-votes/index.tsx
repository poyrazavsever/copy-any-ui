import { Radio_Canada_Big } from "next/font/google";
import type { CSSProperties } from "react";
import { Board } from "./board";
import s from "./dash-votes.module.css";

const sans = Radio_Canada_Big({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#e7efec",
  "--sec-fg": "#0c3a42",
  "--sec-muted": "#48666b",
  "--sec-accent": "#ff7d33",
  "--sec-accent-fg": "#0c2f36",
  "--sec-raised": "#f8fbfa",
  "--sec-bar": "#b3d6ce",
  "--sec-deep": "#0c3a42",
  "--sec-deep-fg": "#f1f8f5",
  "--sec-line": "#c3d2ce",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashVotesPage() {
  return (
    <main className={s.root} style={theme}>
      <Board />
    </main>
  );
}
