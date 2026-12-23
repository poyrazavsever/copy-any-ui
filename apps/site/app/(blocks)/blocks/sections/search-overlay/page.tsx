import { Albert_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { Overview } from "./overview";
import { Palette } from "./palette";
import s from "./search-overlay.module.css";

const sans = Albert_Sans({ subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata = blockMetadata("sections", "search-overlay");

const theme = {
  "--sec-bg": "#f5f5f3",
  "--sec-fg": "#1b1d22",
  "--sec-muted": "#5e626b",
  "--sec-line": "rgba(27, 29, 34, 0.13)",
  "--sec-field": "#ffffff",
  "--sec-accent": "#b9471c",
  "--sec-accent-soft": "rgba(185, 71, 28, 0.13)",
  "--sec-accent-fg": "#ffffff",
  "--sec-dim-top": "rgba(24, 25, 29, 0.1)",
  "--sec-dim-bottom": "rgba(24, 25, 29, 0.62)",
  "--sec-panel": "rgba(50, 51, 54, 0.88)",
  "--sec-panel-fg": "#ffffff",
  "--sec-panel-muted": "#c6c7ca",
  "--sec-panel-line": "rgba(255, 255, 255, 0.2)",
  "--sec-panel-active": "rgba(255, 255, 255, 0.09)",
  "--sec-panel-mark": "rgba(255, 255, 255, 0.26)",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function SearchOverlaySection() {
  return (
    <section className={s.root} style={theme} aria-label="Season overview with command search">
      <Palette>
        <Overview />
      </Palette>
    </section>
  );
}
