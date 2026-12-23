import type { Metadata } from "next";
import { Caveat_Brush, Mulish, Poppins } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./course.module.css";
import { School } from "./school";

export const metadata: Metadata = { title: "Penknife · Landing pages" };

const display = Poppins({ subsets: ["latin"], weight: ["500", "600", "700"] });
const body = Mulish({ subsets: ["latin"] });
const marker = Caveat_Brush({ subsets: ["latin"], weight: "400" });

const theme = {
  "--page-bg": "#ffffff",
  "--page-fg": "#1c1a22",
  "--page-muted": "#5c5a66",
  "--page-accent": "#ff8420",
  "--page-accent-fg": "#1c1a22",
  "--accent-ink": "#b04c00",
  "--soft": "#f4f3f1",
  "--line": "#e4e2df",
  "--field": "#8d8a94",
  "--peach": "#ffe1c1",
  "--green": "#c5e8b2",
  "--shade": "rgba(60, 36, 14, 0.2)",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
  "--font-marker": marker.style.fontFamily,
} as CSSProperties;

export default function CoursePage() {
  return (
    <div className={s.root} style={theme} id="top">
      <School />
    </div>
  );
}
