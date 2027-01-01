import { Hanken_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { Shop } from "./shop";
import s from "./shop-filters.module.css";

const hanken = Hanken_Grotesk({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#f6faf4",
  "--sec-fg": "#35211a",
  "--sec-muted": "#6a584f",
  "--sec-line": "#d5dfd0",
  "--sec-accent": "#1747f0",
  "--sec-accent-fg": "#ffffff",
  "--sec-tile": "#e5eee0",
  "--sec-panel": "#ffffff",
  "--font-display": hanken.style.fontFamily,
  "--font-body": hanken.style.fontFamily,
} as CSSProperties;

export default function ShopFiltersPage() {
  return (
    <div className={s.root} style={theme}>
      <Shop />
    </div>
  );
}
