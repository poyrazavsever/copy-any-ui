import { Gabarito } from "next/font/google";
import type { CSSProperties } from "react";
import { Settings } from "./settings";
import s from "./settings-switchboard.module.css";

const gabarito = Gabarito({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#dcf1e6",
  "--sec-fg": "#0f3327",
  "--sec-muted": "#3f6354",
  "--sec-accent": "#0f3327",
  "--sec-accent-fg": "#f1fbf5",
  "--sec-panel": "#b9e0cd",
  "--sec-plate": "#cdebdc",
  "--sec-field": "#f1fbf5",
  "--sec-line": "#9fcdb7",
  "--sec-hole": "#0b271d",
  "--sec-shade": "#08241a",
  "--sec-metal": "#e9efe6",
  "--sec-lamp": "#ffb63d",
  "--sec-lamp-off": "#86ad9a",
  "--sec-risk": "#c32a17",
  "--sec-cord-1": "#f2482f",
  "--sec-cord-2": "#2a5bf0",
  "--sec-cord-3": "#ffc21a",
  "--sec-cord-4": "#f45fa8",
  "--sec-cord-5": "#7b46dd",
  "--font-display": gabarito.style.fontFamily,
  "--font-body": gabarito.style.fontFamily,
} as CSSProperties;

export default function SettingsSwitchboardPage() {
  return (
    <section className={s.root} style={theme} aria-label="Settings">
      <Settings />
    </section>
  );
}
