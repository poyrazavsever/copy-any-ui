import { Nunito_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-salon-day.module.css";
import { Salon } from "./salon";

const sans = Nunito_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#e8e5df",
  "--sec-fg": "#1c2430",
  "--sec-muted": "#525761",
  "--sec-accent": "#a5154b",
  "--sec-accent-fg": "#ffffff",
  "--sec-open": "#ffffff",
  "--sec-spent": "#dad6cd",
  "--sec-line": "#cfcac0",
  "--sec-colour": "#a5154b",
  "--sec-colour-deep": "#810c38",
  "--sec-colour-tint": "#f3cdd8",
  "--sec-cut": "#0d6a69",
  "--sec-cut-deep": "#084f4f",
  "--sec-cut-tint": "#c2dfdb",
  "--sec-style": "#3a4557",
  "--sec-style-deep": "#263040",
  "--sec-style-tint": "#d0d5de",
  "--sec-shadow": "28, 36, 48",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashSalonDayPage() {
  return (
    <main className={s.root} style={theme}>
      <Salon />
    </main>
  );
}
