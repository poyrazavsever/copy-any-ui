import { Nunito, Sour_Gummy } from "next/font/google";
import type { CSSProperties } from "react";
import { Builder } from "./builder";
import s from "./pricing-scoops.module.css";

const gummy = Sour_Gummy({ subsets: ["latin"], axes: ["wdth"] });
const nunito = Nunito({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#cfe3a8",
  "--sec-fg": "#4b0f26",
  "--sec-muted": "#693245",
  "--sec-accent": "#8f1238",
  "--sec-accent-fg": "#fff5e2",
  "--sec-card": "#e6f2c9",
  "--sec-line": "rgb(75 15 38 / 0.16)",
  "--font-display": gummy.style.fontFamily,
  "--font-body": nunito.style.fontFamily,
} as CSSProperties;

export default function PricingScoopsSection() {
  return (
    <section className={s.root} style={theme} aria-label="Pricing">
      <Builder />
    </section>
  );
}
