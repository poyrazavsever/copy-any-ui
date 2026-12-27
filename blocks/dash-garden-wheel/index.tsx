import { Parkinsans } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-garden-wheel.module.css";
import { Planner } from "./planner";

const parkinsans = Parkinsans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#f3effb",
  "--sec-fg": "#123524",
  "--sec-muted": "#4d6658",
  "--sec-accent": "#ffd93b",
  "--sec-accent-fg": "#123524",
  "--sec-line": "#d9d0ee",
  "--sec-soft": "#e6def6",
  "--sec-panel": "#ffffff",
  // The papers of the wheel, and the job each colour stands for.
  "--leaf": "#1f7a43",
  "--beet": "#8e1551",
  "--beet-deep": "#5a0a33",
  "--carrot": "#ff7a1a",
  "--lemon": "#ffd93b",
  "--sprout": "#5fd07a",
  "--paper": "#fffdf4",
  "--soil": "#43263a",
  "--soil-line": "#5a3850",
  "--font-display": parkinsans.style.fontFamily,
  "--font-body": parkinsans.style.fontFamily,
} as CSSProperties;

export default function DashGardenWheelPage() {
  return (
    <section className={s.root} style={theme} aria-label="Sorrel Yard, garden planner">
      <Planner />
    </section>
  );
}
