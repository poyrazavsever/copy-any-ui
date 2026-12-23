import { Rethink_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { Nav } from "./nav";
import s from "./not-found.module.css";
import { Wall } from "./wall";

const sans = Rethink_Sans({ subsets: ["latin"], weight: ["500", "700"] });

export const metadata = blockMetadata("sections", "not-found");

const theme = {
  "--sec-bg": "#f7f6f2",
  "--sec-fg": "#131412",
  "--sec-muted": "#5d5f59",
  "--sec-accent": "#2545f5",
  "--sec-accent-fg": "#ffffff",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function NotFoundSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="not-found-title">
      <Wall />
      <Nav />
      <div className={s.home}>
        <h2 id="not-found-title">
          <span className={s.hidden}>404. </span>Nothing lives here.
        </h2>
        <a href="#home">Take me home</a>
      </div>
    </section>
  );
}
