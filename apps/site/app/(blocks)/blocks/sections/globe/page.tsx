import { Hanken_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { Globe } from "./globe";
import s from "./globe.module.css";

const face = Hanken_Grotesk({ subsets: ["latin"] });

export const metadata = blockMetadata("sections", "globe");

const theme = {
  "--sec-bg": "#11100f",
  "--sec-fg": "#f6f1ec",
  "--sec-muted": "#a1978e",
  "--sec-accent": "#ff9a52",
  "--sec-accent-fg": "#1c0f05",
  "--sec-rim": "#ffe6cf",
  "--sec-sphere": "#151311",
  "--sec-line": "rgba(246, 241, 236, 0.42)",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function GlobeSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="globe-title">
      <h2 id="globe-title" className={s.title}>
        Winches built in Gdańsk, hauling on five continents
      </h2>
      <Globe />
    </section>
  );
}
