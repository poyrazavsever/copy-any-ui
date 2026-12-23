import { Manrope } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { PosterRoom } from "./poster-room";
import s from "./project-stack.module.css";

const sans = Manrope({ subsets: ["latin"], weight: ["300", "500", "800"] });

export const metadata = blockMetadata("sections", "project-stack");

const theme = {
  "--sec-bg": "#f3f1ea",
  "--sec-fg": "#1b1c18",
  "--sec-muted": "#66675f",
  "--sec-accent": "#2536e6",
  "--sec-accent-fg": "#f3f1ea",
  "--poster-ink": "#141511",
  "--poster-blue": "#2536e6",
  "--poster-red": "#ef4423",
  "--poster-bone": "#e8dfcb",
  "--poster-mint": "#c9d6cb",
  "--poster-pink": "#f4b9c1",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function ProjectStackSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="ps-title">
      <header className={s.head}>
        <h2 id="ps-title" className={s.title}>
          Stand in the middle of it.
        </h2>
        <p className={s.text}>
          Six years of posters, hung in one round room. Give the wall a push.
        </p>
      </header>
      <PosterRoom />
    </section>
  );
}
