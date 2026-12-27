import { Imbue, Mulish } from "next/font/google";
import type { CSSProperties } from "react";
import { Hero } from "./hero";

const display = Imbue({ subsets: ["latin"], axes: ["opsz"] });
const body = Mulish({ subsets: ["latin"] });

const theme = {
  "--hero-bg": "#a9c8e6",
  "--hero-peach": "#ffd3b0",
  "--hero-mauve": "#a794bd",
  "--hero-fg": "#1a2552",
  "--hero-muted": "#4b5273",
  "--hero-navy": "#1a2552",
  "--hero-accent": "#e8432a",
  "--hero-accent-deep": "#bf2c17",
  "--hero-accent-fg": "#ffffff",
  "--hero-cloth": "#fff8f0",
  "--hero-line": "#e3d8d3",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function BalloonRisePage() {
  return <Hero style={theme} />;
}
