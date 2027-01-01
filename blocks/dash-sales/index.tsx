import { Onest } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-sales.module.css";
import { Sales } from "./sales";

const sans = Onest({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#e6eaef",
  "--sec-fg": "#15223f",
  "--sec-muted": "#515d76",
  "--sec-accent": "#d4351a",
  "--sec-accent-fg": "#ffffff",
  "--sec-panel": "#ffffff",
  "--sec-line": "#d5dbe4",
  "--sec-ink": "#15223f",
  "--sec-ink-fg": "#ffffff",
  "--sec-ink-muted": "#b3bfd8",
  "--sec-ink-line": "#2b3a5e",
  "--sec-on-ink": "#ff6a4d",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashSalesPage() {
  return (
    <main className={s.root} style={theme}>
      <Sales />
    </main>
  );
}
