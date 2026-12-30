import { Rethink_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Calculator } from "./calculator";
import s from "./quote-painter.module.css";

const face = Rethink_Sans({ subsets: ["latin"], weight: ["400", "500", "700", "800"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#15183f",
  "--sec-muted": "#555770",
  "--sec-accent": "#2331cf",
  "--sec-accent-fg": "#ffffff",
  "--sec-putty": "#e3dccf",
  "--sec-putty-deep": "#cdc3b1",
  "--sec-yellow": "#ffc916",
  "--sec-line": "#d9d6ce",
  "--sec-control": "#85838f",
  "--sec-error": "#a3200d",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function QuotePainterSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="quote-painter-title">
      <Calculator />
    </section>
  );
}
