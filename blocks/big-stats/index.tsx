import { Anek_Latin, Noto_Serif_Display } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./big-stats.module.css";
import { Stats } from "./stats";

const display = Noto_Serif_Display({ subsets: ["latin"], weight: "500" });
const body = Anek_Latin({ subsets: ["latin"], weight: ["400", "500"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#0b3823",
  "--sec-muted": "#48665a",
  "--sec-accent": "#c4006a",
  "--sec-accent-fg": "#ffffff",
  "--sec-field": "#62c956",
  "--sec-line": "#d3dfd8",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function BigStatsPage() {
  return (
    <section className={s.root} style={theme} aria-labelledby="big-stats-title">
      <Stats />
    </section>
  );
}
