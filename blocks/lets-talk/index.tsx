import { Google_Sans_Flex } from "next/font/google";
import type { CSSProperties } from "react";
import { Contact } from "./contact";
import s from "./lets-talk.module.css";

const font = Google_Sans_Flex({
  subsets: ["latin"],
  weight: "variable",
  axes: ["ROND", "wdth"],
  adjustFontFallback: false,
  fallback: ["Verdana", "sans-serif"],
});

const theme = {
  "--sec-bg": "#86ccf7",
  "--sec-fg": "#0b2a20",
  "--sec-muted": "#1f473c",
  "--sec-accent": "#ffd91f",
  "--sec-accent-fg": "#0b2a20",
  "--sec-gap": "#ffffff",
  "--sec-gap-hint": "#4f6a62",
  "--sec-fold": "#e9f5fd",
  "--font-display": font.style.fontFamily,
  "--font-body": font.style.fontFamily,
} as CSSProperties;

export default function LetsTalkSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="lets-talk-title">
      <Contact />
    </section>
  );
}
