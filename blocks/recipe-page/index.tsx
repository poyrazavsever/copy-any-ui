import { Albert_Sans, Gabarito } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./recipe-page.module.css";
import { Recipe } from "./recipe-view";

const display = Gabarito({ subsets: ["latin"] });
const body = Albert_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#1d2620",
  "--sec-muted": "#5f6a62",
  "--sec-line": "#dde3de",
  "--sec-accent": "#b3211c",
  "--sec-accent-deep": "#8f1512",
  "--sec-accent-fg": "#ffffff",
  "--sec-herb": "#1f5b33",
  "--sec-herb-soft": "#e6f1e8",
  "--sec-herb-fg": "#ffffff",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function RecipePage() {
  return (
    <div className={s.root} style={theme}>
      <Recipe />
    </div>
  );
}
