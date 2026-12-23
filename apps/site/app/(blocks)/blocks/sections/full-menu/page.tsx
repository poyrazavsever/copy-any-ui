import { Fira_Sans_Extra_Condensed, Spline_Sans_Mono } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { FullMenu } from "./full-menu";
import s from "./full-menu.module.css";

const display = Fira_Sans_Extra_Condensed({ subsets: ["latin"], weight: "800" });
const body = Spline_Sans_Mono({ subsets: ["latin"], weight: ["400", "500"] });

export const metadata = blockMetadata("sections", "full-menu");

const theme = {
  "--sec-bg": "#fafaf8",
  "--sec-fg": "#141513",
  "--sec-muted": "#5f625c",
  "--sec-accent": "#d8432b",
  "--sec-accent-fg": "#ffffff",
  "--sec-photo-bg": "#1b1c1a",
  "--sec-photo-fg": "#ffffff",
  "--sec-photo-shade": "rgba(12, 13, 11, 0.42)",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function FullMenuSection() {
  return (
    <section className={s.root} style={theme} aria-label="Site menu">
      <FullMenu />
    </section>
  );
}
