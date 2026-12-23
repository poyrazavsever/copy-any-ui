import { Hanken_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { Columns } from "./columns";
import s from "./feature-tabs.module.css";

const body = Hanken_Grotesk({ subsets: ["latin"], weight: ["300", "400", "500"] });

export const metadata = blockMetadata("sections", "feature-tabs");

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#1b2a2a",
  "--sec-muted": "#5f706e",
  "--sec-soft": "#8fa19e",
  "--sec-accent": "#ffffff",
  "--sec-accent-fg": "#1b2a2a",
  "--sec-card": "#f5f8f7",
  "--sec-card-hover": "#ecf1ef",
  "--sec-line": "#e6ecea",
  "--sec-photo-fg": "#ffffff",
  "--sec-shade": "rgba(14, 26, 27, 0.72)",
  "--sec-track": "rgba(255, 255, 255, 0.32)",
  "--font-display": body.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function FeatureTabsSection() {
  return (
    <section className={s.root} style={theme}>
      <h2 className={s.title}>
        Four small cabins,
        <br />
        <span>four kinds of quiet</span>
      </h2>
      <Columns />
    </section>
  );
}
