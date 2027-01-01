import { Gantari } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-foodbank.module.css";
import { Week } from "./week";

const sans = Gantari({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#3b1738",
  "--sec-muted": "#6d5069",
  "--sec-accent": "#2b7a33",
  "--sec-accent-fg": "#ffffff",
  "--sec-gap": "#ffec8f",
  "--sec-leaf": "#e3f1dd",
  "--sec-line": "#d5e3cf",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashFoodbankPage() {
  return (
    <main className={s.root} style={theme}>
      <Week />
    </main>
  );
}
