import { Lexend } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-visitors.module.css";
import { Visitors } from "./visitors";

const sans = Lexend({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#252138",
  "--sec-fg": "#f6f2ea",
  "--sec-muted": "#b9b3cd",
  "--sec-accent": "#ff8a70",
  "--sec-accent-fg": "#252138",
  "--sec-panel": "#332e4b",
  "--sec-line": "#484262",
  "--sec-search": "#7ce3b9",
  "--sec-links": "#a596f2",
  "--sec-letter": "#ff8a70",
  "--sec-direct": "#f3d48d",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashVisitorsPage() {
  return (
    <main className={s.root} style={theme}>
      <Visitors />
    </main>
  );
}
