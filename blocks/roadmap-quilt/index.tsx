import { Bricolage_Grotesque } from "next/font/google";
import type { CSSProperties } from "react";
import { Quilt } from "./quilt";
import s from "./roadmap-quilt.module.css";

const font = Bricolage_Grotesque({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#2d2899",
  "--sec-fg": "#fff3de",
  "--sec-muted": "#cdc8f5",
  "--sec-accent": "#ffc02e",
  "--sec-accent-fg": "#1c1766",
  "--sec-deep": "#1c1766",
  "--sec-raised": "#3d38b3",
  "--sec-coral": "#ff6a55",
  "--sec-cream": "#fff3de",
  "--sec-aqua": "#55d3cb",
  "--sec-mustard": "#ffc02e",
  "--sec-rose": "#ff9dbb",
  "--sec-indigo": "#2d2899",
  "--font-display": font.style.fontFamily,
  "--font-body": font.style.fontFamily,
} as CSSProperties;

export default function RoadmapQuiltSection() {
  return (
    <section className={s.root} style={theme} aria-label="Roadmap">
      <Quilt />
    </section>
  );
}
