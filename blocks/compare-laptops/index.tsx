import { Geist } from "next/font/google";
import type { CSSProperties } from "react";
import { Compare } from "./compare";
import s from "./compare-laptops.module.css";

const face = Geist({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#e9ebee",
  "--sec-fg": "#20242b",
  "--sec-muted": "#575e69",
  "--sec-line": "#cdd1d7",
  "--sec-field": "#f9fafb",
  "--sec-bar": "#a3a9b3",
  "--sec-accent": "#1d43f5",
  "--sec-accent-fg": "#ffffff",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function CompareLaptopsPage() {
  return (
    <div className={s.root} style={theme}>
      <Compare />
    </div>
  );
}
