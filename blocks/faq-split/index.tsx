import { Be_Vietnam_Pro } from "next/font/google";
import type { CSSProperties } from "react";
import { Desk } from "./desk";
import s from "./faq-split.module.css";

const font = Be_Vietnam_Pro({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#11392d",
  "--sec-muted": "#52695f",
  "--sec-accent": "#ff8b2e",
  "--sec-accent-fg": "#0b3024",
  "--sec-panel": "#0e4938",
  "--sec-panel-fg": "#ffffff",
  "--sec-panel-muted": "#cfe7db",
  "--sec-mint": "#e5f5ec",
  "--sec-line": "#d5e6dd",
  "--font-display": font.style.fontFamily,
  "--font-body": font.style.fontFamily,
} as CSSProperties;

export default function FaqSplitSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="faq-split-title">
      <Desk />
    </section>
  );
}
