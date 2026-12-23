import { Outfit, Tulpen_One } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { backdrop } from "./data";
import { DrillMenu } from "./drill-menu";
import { MegaMenu } from "./mega-menu";
import s from "./mega-menu.module.css";

const body = Outfit({ subsets: ["latin"], weight: ["400", "500", "600"] });
const display = Tulpen_One({ subsets: ["latin"], weight: "400" });

export const metadata = blockMetadata("sections", "mega-menu");

const theme = {
  "--sec-bg": "#1b1917",
  "--sec-fg": "#fdfbf7",
  "--sec-muted": "#6d675f",
  "--sec-accent": "#fdfbf7",
  "--sec-accent-fg": "#221f1b",
  "--sec-panel": "#fdfbf7",
  "--sec-panel-fg": "#221f1b",
  "--sec-line": "rgba(34, 31, 27, 0.1)",
  "--sec-dim": "rgba(20, 17, 14, 0.56)",
  "--sec-photo-shade": "rgba(20, 17, 14, 0.62)",
  "--sec-photo-fg": "#ffffff",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function MegaMenuSection() {
  return (
    <section className={s.root} style={theme} aria-label="Store header">
      {/* biome-ignore lint/performance/noImgElement: remote photo in a copy-paste block (Prydumano Design, Unsplash) */}
      <img src={backdrop} alt="" className={s.backdrop} />
      <MegaMenu />
      <DrillMenu />
    </section>
  );
}
