import { Hanken_Grotesk, Young_Serif } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./timeline-rings.module.css";
import { Walk } from "./walk";

const serif = Young_Serif({ subsets: ["latin"], weight: "400" });
const sans = Hanken_Grotesk({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#0d4030",
  "--sec-fg": "#ffffff",
  "--sec-muted": "#b4cfc2",
  "--sec-accent": "#ffd3c0",
  "--sec-accent-fg": "#0a3326",
  "--sec-line": "#3b6f5d",
  "--heart": "#e0987f",
  "--sap": "#f4c9b4",
  "--late": "#8e4a3c",
  "--bark": "#4a2a26",
  "--bast": "#c9785f",
  "--char": "#25130f",
  "--silt": "#6b8f9c",
  "--ring": "#ffe6d9",
  "--font-display": serif.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function TimelineRingsPage() {
  return (
    <section className={s.root} style={theme} aria-labelledby="rings-title">
      <Walk start={2025} />
    </section>
  );
}
