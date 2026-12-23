import { ArrowDown } from "lucide-react";
import { Anton, Inter, Permanent_Marker } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import styles from "./brush.module.css";

export const metadata = blockMetadata("heroes", "brush-script");

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-brush-display" });
const script = Permanent_Marker({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-brush-script",
});
const body = Inter({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-brush-body" });

const links = ["Work", "About", "Services", "Contact"];
const lines = ["Work that", "speaks", "louder than", "words"];

function MenuIcon() {
  return (
    <svg viewBox="0 0 40 24" aria-hidden="true" className={styles.menuIcon}>
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M14 4h24" />
        <path d="M2 12h36" />
        <path d="M10 20h28" />
      </g>
    </svg>
  );
}

export default function BrushScriptHero() {
  return (
    <section
      className={`${styles.root} ${display.variable} ${script.variable} ${body.variable}`}
      aria-label="Redline Studio"
    >
      <div className={styles.grain} aria-hidden="true" />
      <div className={`${styles.rule} ${styles.ruleMid}`} aria-hidden="true" />
      <div className={`${styles.rule} ${styles.ruleLow}`} aria-hidden="true" />

      <header className={styles.nav}>
        <a href="#top" className={styles.logo} aria-label="Redline Studio home">
          <span className={styles.dot} />
        </a>
        <nav aria-label="Main" className={styles.links}>
          {links.map((l) => (
            <a key={l} href={`#${l.toLowerCase()}`}>
              {l}
            </a>
          ))}
        </nav>
        <button type="button" className={styles.menu} aria-label="Open menu">
          <MenuIcon />
        </button>
      </header>

      <div className={styles.stage}>
        <h1 className={styles.title}>
          {lines.map((line, i) => (
            <span
              key={line}
              className={`${styles.line} ${styles[`l${i + 1}`]}`}
              style={{ animationDelay: `${0.15 + i * 0.1}s` }}
            >
              {line}
            </span>
          ))}
        </h1>

        {/* Hand-drawn accents */}
        <svg viewBox="0 0 200 40" aria-hidden="true" className={styles.swoosh}>
          <path
            d="M4 22c40-10 110-14 190-10M36 34c38-9 84-12 130-12"
            fill="none"
            stroke="currentColor"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </svg>
        <svg viewBox="0 0 40 40" aria-hidden="true" className={styles.cross}>
          <path
            d="M6 6l28 28M33 7L7 33"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
        <svg viewBox="0 0 60 60" aria-hidden="true" className={styles.zig}>
          <path
            d="M31 6c-1 16 0 32 -2 48M8 20c15 6 30 13 45 20M52 17c-14 8 -30 17 -44 26"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>

        <p className={styles.script}>
          <span className={styles.s1}>We make it felt</span>
          <span className={styles.s2}>not just seen</span>
        </p>
        <svg viewBox="0 0 400 60" aria-hidden="true" className={styles.scribble}>
          <path
            d="M6 50c60-14 130-20 200-24M70 52l18-30 6 26 18-28 4 24 20-26 2 22 26-20 4 16 40-14 4 10 140-22"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <a href="#work" className={styles.scroll}>
        <span className={styles.scrollRing} aria-hidden="true">
          <ArrowDown strokeWidth={1.5} />
        </span>
        <span>Scroll to explore</span>
      </a>

      <p className={styles.note}>
        An independent studio
        <br />
        shaping loud brands,
        <br />
        sharp campaigns and
        <br />
        honest digital work.
        <svg viewBox="0 0 140 10" aria-hidden="true" className={styles.noteLine}>
          <path
            d="M2 6c40-3 90-4 136-3"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      </p>
    </section>
  );
}
