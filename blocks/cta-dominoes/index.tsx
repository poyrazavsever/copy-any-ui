import { Golos_Text } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./cta-dominoes.module.css";
import { Dominoes } from "./dominoes";

const sans = Golos_Text({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#2448e8",
  "--sec-fg": "#ffffff",
  "--sec-muted": "#e2e8ff",
  "--sec-accent": "#ffe94a",
  "--sec-accent-fg": "#17246b",
  "--sec-field": "#fffbd6",
  "--sec-wrong": "#a3152a",
  "--dom-floor": "#3459f5",
  "--dom-riser": "#1a35b8",
  "--dom-shadow": "#1b39c4",
  "--dom-ink": "#40060f",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function CtaDominoesSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="dominoes-title">
      <Dominoes />
    </section>
  );
}
