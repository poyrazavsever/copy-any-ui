import { Geologica } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-ask.module.css";
import { ShopTalk } from "./shop-talk";

const geologica = Geologica({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

const theme = {
  "--sec-bg": "#ccd9d3",
  "--sec-fg": "#0d3229",
  "--sec-muted": "#3f5b53",
  "--sec-accent": "#5cc1ff",
  "--sec-accent-fg": "#0d3229",
  "--sec-sheet": "#eef4f1",
  "--sec-line": "#a9bcb4",
  "--sec-field": "#ffffff",
  "--font-display": geologica.style.fontFamily,
  "--font-body": geologica.style.fontFamily,
} as CSSProperties;

export default function DashAskPage() {
  return (
    <main className={s.root} style={theme}>
      <ShopTalk />
    </main>
  );
}
