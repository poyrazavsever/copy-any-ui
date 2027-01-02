import { Libre_Franklin } from "next/font/google";
import type { CSSProperties } from "react";
import { Journal } from "./journal";
import s from "./journal-row.module.css";

const font = Libre_Franklin({ subsets: ["latin"], weight: ["400", "600", "800"] });

const theme = {
  "--sec-bg": "#f5f7f7",
  "--sec-fg": "#16302b",
  "--sec-muted": "#53665f",
  "--sec-accent": "#ab3a20",
  "--sec-accent-fg": "#ffffff",
  "--sec-stone": "#d8dfde",
  "--font-display": font.style.fontFamily,
  "--font-body": font.style.fontFamily,
} as CSSProperties;

export default function JournalRowSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="journal-row-title">
      <Journal />
    </section>
  );
}
