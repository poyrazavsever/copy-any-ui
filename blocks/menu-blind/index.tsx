import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import type { CSSProperties } from "react";
import { BlindMenu } from "./blind-menu";
import s from "./menu-blind.module.css";

const display = Sofia_Sans_Extra_Condensed({ subsets: ["latin"] });
const body = Sofia_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#0c4034",
  "--sec-fg": "#f3f6ea",
  "--sec-muted": "#b4cfc0",
  "--sec-accent": "#ffdc2e",
  "--sec-accent-fg": "#22231f",
  "--sec-cloth": "#262725",
  "--sec-line": "#ffffff",
  "--sec-deep": "#072c24",
  "--sec-rim": "#14584a",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function MenuBlindSection() {
  return (
    <section className={s.root} style={theme} aria-label="Pell Street Theatre">
      <BlindMenu />
    </section>
  );
}
