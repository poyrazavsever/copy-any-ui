import { Gantari } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dye-fold.module.css";
import { Hero } from "./hero";

const font = Gantari({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#f1f3f6",
  "--sec-fg": "#171a2b",
  "--sec-muted": "#565b6e",
  "--sec-accent": "#24409c",
  "--sec-accent-fg": "#ffffff",
  "--sec-line": "#cfd3de",
  // The three dyes. The cloth is coloured with these, and the bath too.
  "--sec-indigo": "#24409c",
  "--sec-madder": "#d5325c",
  "--sec-weld": "#f5c421",
  "--font-display": font.style.fontFamily,
  "--font-body": font.style.fontFamily,
} as CSSProperties;

export default function DyeFoldPage() {
  return (
    <main className={s.root} style={theme} id="top">
      <Hero />
    </main>
  );
}
