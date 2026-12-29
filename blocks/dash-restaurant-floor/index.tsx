import { Public_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-restaurant-floor.module.css";
import { Host } from "./host";

const sans = Public_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#0c3427",
  "--sec-fg": "#f7f2df",
  "--sec-muted": "#a8c6b6",
  "--sec-accent": "#ffb21f",
  "--sec-accent-fg": "#2f1e00",
  "--sec-floor": "#124434",
  "--sec-line": "#39705b",
  "--sec-booked": "#4c8a72",
  "--sec-table": "#f7f2df",
  "--sec-table-fg": "#0f3a2b",
  "--sec-table-muted": "#466355",
  "--sec-table-line": "#c9c7ae",
  "--sec-chair": "#cfccb0",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashRestaurantFloorSection() {
  return (
    <section className={s.root} style={theme} aria-label="Host screen, Fennel Yard">
      <Host />
    </section>
  );
}
