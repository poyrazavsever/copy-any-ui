import { Sofia_Sans_Semi_Condensed } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-garage-jobs.module.css";
import { Workshop } from "./workshop";

const sofia = Sofia_Sans_Semi_Condensed({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#1d2125",
  "--sec-muted": "#555d65",
  "--sec-accent": "#d3f000",
  "--sec-accent-fg": "#1d2125",
  "--sec-hall": "#1f2327",
  "--sec-hall-line": "#30363c",
  "--sec-yard": "#3a4147",
  "--sec-yard-line": "#59626a",
  "--sec-on-dark": "#ffffff",
  "--sec-on-dark-muted": "#c3cad0",
  "--sec-steel": "#dfe4e8",
  "--sec-line": "#d5dade",
  "--sec-soft": "#edf0f2",
  "--sec-late": "#bb3405",
  "--sec-late-dark": "#ffa27a",
  "--font-display": sofia.style.fontFamily,
  "--font-body": sofia.style.fontFamily,
} as CSSProperties;

export default function DashGarageJobsSection() {
  return (
    <section className={s.root} style={theme} aria-label="Job board, Brindle Road Garage">
      <Workshop />
    </section>
  );
}
