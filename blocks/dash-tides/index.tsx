import { Geist } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-tides.module.css";
import { Harbour } from "./harbour";

const geist = Geist({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#07332f",
  "--sec-fg": "#eaf5f0",
  "--sec-muted": "#9cc4b9",
  "--sec-accent": "#ff7d5e",
  "--sec-accent-fg": "#3a0f05",
  "--sec-wheel": "#12544d",
  "--sec-wheel-2": "#23756b",
  "--sec-line": "#30766c",
  "--sec-foam": "#e4f1ec",
  "--sec-foam-2": "#d0e4dc",
  "--sec-ink": "#0a3732",
  "--sec-ink-muted": "#466c65",
  "--sec-water": "#2f8f80",
  "--sec-mud": "#8fb1a7",
  "--font-display": geist.style.fontFamily,
  "--font-body": geist.style.fontFamily,
} as CSSProperties;

export default function DashTidesSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="tides-title">
      <Harbour />
    </section>
  );
}
