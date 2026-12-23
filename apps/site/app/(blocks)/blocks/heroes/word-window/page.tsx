import { Inter, Inter_Tight } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import styles from "./hero.module.css";

const display = Inter_Tight({ subsets: ["latin"], weight: ["800"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-body" });

export const metadata = blockMetadata("heroes", "word-window");

const before = ["G", "R"];
const after = ["V", "E"];

function Mark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <rect
        x="5.5"
        y="1"
        width="7"
        height="16"
        rx="3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

export default function WordWindowHero() {
  return (
    <section className={`${styles.root} ${display.variable} ${body.variable}`} aria-label="Grove">
      <nav className={styles.nav} aria-label="Main">
        <a href="#top" className={styles.logo}>
          <Mark />
          Grove
        </a>
        <a href="#journeys" className={styles.navLink}>
          Journeys
        </a>
      </nav>

      <div className={styles.stage}>
        <h1 className={styles.word} aria-label="Grove">
          {before.map((l, i) => (
            <span
              key={l}
              aria-hidden="true"
              className={styles.letter}
              style={{ animationDelay: `${i * 80}ms` } as CSSProperties}
            >
              {l}
            </span>
          ))}
          <span className={styles.window}>
            {/* Multnomah Falls, Oregon. Unsplash photo-1433086966358-54859d0ed716 (credit: see unsplash.com/photos for this id) */}
            {/* biome-ignore lint/performance/noImgElement: blocks load remote Unsplash photos with a plain img */}
            <img
              src="https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=2000&q=80"
              alt="A tall waterfall dropping through a mossy green gorge under a stone bridge"
            />
          </span>
          {after.map((l, i) => (
            <span
              key={l}
              aria-hidden="true"
              className={styles.letter}
              style={{ animationDelay: `${160 + i * 80}ms` } as CSSProperties}
            >
              {l}
            </span>
          ))}
        </h1>
      </div>

      <div className={styles.line} aria-hidden="true" />
    </section>
  );
}
