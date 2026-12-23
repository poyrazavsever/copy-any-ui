import { Albert_Sans, Yellowtail } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { CapStudio } from "./cap-studio";
import s from "./configurator.module.css";

const face = Albert_Sans({ subsets: ["latin"], weight: ["500", "600", "700"] });
const script = Yellowtail({ subsets: ["latin"], weight: "400" });

export const metadata = blockMetadata("sections", "configurator");

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#24211e",
  "--sec-muted": "#6f6a64",
  "--sec-line": "#a7a19a",
  "--sec-accent": "#24211e",
  "--sec-accent-fg": "#ffffff",
  "--sec-shadow": "rgba(48, 40, 32, 0.42)",
  // dyes and threads
  "--sec-chalk": "#efe9dd",
  "--sec-clay": "#c4532f",
  "--sec-marigold": "#e3a62f",
  "--sec-moss": "#66754f",
  "--sec-lake": "#3b6d8f",
  "--sec-plum": "#6d3350",
  "--sec-ink": "#2f3440",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
  "--font-thread": script.style.fontFamily,
} as CSSProperties;

export default function ConfiguratorSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="configurator-title">
      <CapStudio />
    </section>
  );
}
