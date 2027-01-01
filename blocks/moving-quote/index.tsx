import { Hanken_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./moving-quote.module.css";
import { Quote } from "./quote";

const face = Hanken_Grotesk({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#f2fbfa",
  "--sec-fg": "#0e1f45",
  "--sec-muted": "#4d5a78",
  "--sec-line": "#cbdde0",
  "--sec-accent": "#ffc91f",
  "--sec-accent-deep": "#e5ab00",
  "--sec-accent-fg": "#0e1f45",
  "--sec-sky": "#c9ecea",
  "--sec-field": "#ffffff",
  "--sec-error": "#b3261e",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function MovingQuotePage() {
  return (
    <div className={s.root} style={theme}>
      <Quote />
    </div>
  );
}
