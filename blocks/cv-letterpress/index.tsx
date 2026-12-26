import { League_Gothic, Source_Serif_4 } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./cv-letterpress.module.css";
import { Forme } from "./forme";

const wood = League_Gothic({ subsets: ["latin"], variable: "--cv-wood" });
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--cv-serif" });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#1e1236",
  "--sec-muted": "#5f5673",
  "--sec-accent": "#e62d14",
  "--sec-accent-fg": "#ffffff",
  "--font-display": "var(--cv-wood), 'Arial Narrow', sans-serif",
  "--font-body": "var(--cv-serif), Georgia, serif",
} as CSSProperties;

export default function CvLetterpress() {
  return (
    <main className={`${s.root} ${wood.variable} ${serif.variable}`} style={theme}>
      <Forme />
    </main>
  );
}
