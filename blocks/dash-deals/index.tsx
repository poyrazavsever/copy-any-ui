import { Schibsted_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-deals.module.css";
import { Deals } from "./deals";

const sans = Schibsted_Grotesk({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#f7f6f2",
  "--sec-fg": "#17312a",
  "--sec-muted": "#45574f",
  "--sec-accent": "#c1123a",
  "--sec-accent-fg": "#ffffff",
  "--sec-panel": "#ffffff",
  "--sec-line": "#dcdcd2",
  /* The ground of the four columns gets warmer, the blocks in the forecast get deeper. */
  "--sec-ground-0": "#ebebe4",
  "--sec-ground-1": "#f0e8d9",
  "--sec-ground-2": "#f5e0c5",
  "--sec-ground-3": "#f8d5b0",
  "--sec-stage-0": "#c9cdbf",
  "--sec-stage-1": "#9db8a4",
  "--sec-stage-2": "#4f8069",
  "--sec-stage-3": "#2a5b49",
  "--sec-stage-4": "#17312a",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashDealsPage() {
  return (
    <main className={s.root} style={theme}>
      <Deals />
    </main>
  );
}
