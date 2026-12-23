import { Outfit } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { Waitlist } from "./waitlist";
import s from "./waitlist.module.css";

const face = Outfit({ subsets: ["latin"], weight: ["300", "400", "500", "600"] });

export const metadata = blockMetadata("sections", "waitlist");

const theme = {
  "--sec-bg": "#060708",
  "--sec-fg": "#f4f1ec",
  "--sec-muted": "#a9afb6",
  "--sec-accent": "#f4f1ec",
  "--sec-accent-fg": "#17191c",
  "--sec-warm": "#ff8a2b",
  "--sec-cold": "#8fb4d6",
  "--sec-glass": "rgba(20, 25, 31, 0.44)",
  "--sec-glass-line": "rgba(205, 224, 242, 0.2)",
  "--sec-field": "rgba(4, 5, 7, 0.72)",
  "--sec-error": "#ffb27a",
  "--sec-word-line": "rgba(205, 224, 242, 0.36)",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function WaitlistSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="waitlist-title">
      <Waitlist />
    </section>
  );
}
