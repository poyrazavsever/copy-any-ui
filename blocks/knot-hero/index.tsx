import { Hubot_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Hero } from "./hero";
import s from "./knot-hero.module.css";

// Hubot Sans is variable on weight and width: heavy and a little narrow for the headline.
const font = Hubot_Sans({ subsets: ["latin"], axes: ["wdth"] });

const theme = {
  "--sec-bg": "#ff5a1f",
  "--sec-fg": "#101a44",
  "--sec-muted": "#101a44",
  "--sec-accent": "#101a44",
  "--sec-accent-fg": "#fffaf2",
  "--sec-rope": "#faf7f0",
  "--sec-tracer": "#2346d8",
  "--font-display": font.style.fontFamily,
  "--font-body": font.style.fontFamily,
} as CSSProperties;

export default function KnotHeroPage() {
  return (
    <main className={s.root} style={theme} id="top">
      <Hero />
    </main>
  );
}
