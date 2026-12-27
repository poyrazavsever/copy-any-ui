import { Gantari } from "next/font/google";
import type { CSSProperties } from "react";
import { Centre } from "./centre";
import s from "./notify-bells.module.css";

const gantari = Gantari({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#0f4a34",
  "--sec-fg": "#132a21",
  "--sec-muted": "#55695f",
  "--sec-accent": "#0f4a34",
  "--sec-accent-fg": "#ffffff",
  "--sec-panel": "#ffffff",
  "--sec-soft": "#edf3ef",
  "--sec-line": "#dbe5df",
  "--sec-board-fg": "#f4faf5",
  "--rail": "#dcebe1",
  "--rail-shade": "#7fa892",
  // One ribbon for each bell.
  "--door": "#ff7fb2",
  "--dinner": "#ff9440",
  "--parcels": "#7cc8ff",
  "--laundry": "#ffe05c",
  "--rent": "#c4a5ff",
  "--plants": "#a6e86e",
  "--font-display": gantari.style.fontFamily,
  "--font-body": gantari.style.fontFamily,
} as CSSProperties;

export default function NotifyBellsPage() {
  return (
    <section className={s.root} style={theme} aria-label="House notifications">
      <Centre />
    </section>
  );
}
