import { Reddit_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Flight } from "./flight";
import s from "./pricing-canal.module.css";

const sans = Reddit_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#f9d3c5",
  "--sec-fg": "#1b2340",
  "--sec-muted": "#5a4a5c",
  "--sec-accent": "#1b2340",
  "--sec-accent-fg": "#fff6f1",
  "--sec-wall": "#eeb09d",
  "--sec-coping": "#fff1ea",
  "--sec-water": "#08747a",
  "--sec-water-fg": "#f2fffd",
  "--sec-surface": "#6fd3cb",
  "--sec-gate": "#c23a2a",
  "--sec-gate-shade": "#98291c",
  "--sec-hull": "#1b2340",
  "--sec-cabin": "#fff6f1",
  "--sec-field": "#fde8df",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function PricingCanalSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="canal-title">
      <Flight />
    </section>
  );
}
