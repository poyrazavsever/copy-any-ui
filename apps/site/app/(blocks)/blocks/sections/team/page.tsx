import { Outfit } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { Members } from "./members";
import s from "./team.module.css";

const face = Outfit({ subsets: ["latin"], weight: ["400", "500", "800"] });

export const metadata = blockMetadata("sections", "team");

const theme = {
  "--sec-bg": "#e4e4e2",
  "--sec-fg": "#1d1b1c",
  "--sec-muted": "#5d595b",
  "--sec-accent": "#f22d6f",
  "--sec-accent-fg": "#1d1b1c",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function TeamSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="team-title">
      <h2 id="team-title" className={s.title}>
        Members
      </h2>
      <Members />
    </section>
  );
}
