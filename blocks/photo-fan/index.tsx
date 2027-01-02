import { Commissioner, Noto_Serif_Display } from "next/font/google";
import type { CSSProperties } from "react";
import { Fan } from "./fan";
import s from "./photo-fan.module.css";

const serif = Noto_Serif_Display({ subsets: ["latin"], weight: "300" });
const sans = Commissioner({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#0b1510",
  "--sec-fg": "#f7f8f3",
  "--sec-muted": "#a8b6ac",
  "--sec-accent": "#f3ea9f",
  "--sec-accent-fg": "#14211a",
  "--sec-line": "#3b4b41",
  "--font-display": serif.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function PhotoFanPage() {
  return (
    <main className={s.root} style={theme}>
      <Fan />
    </main>
  );
}
