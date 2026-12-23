import { Anton, Poppins } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import styles from "./sunset.module.css";

export const metadata = blockMetadata("heroes", "sunset-heroes");

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-sunset-display" });
const body = Poppins({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-sunset-body",
});

// Photo: AI-generated image of three figures running through a grass field at dusk.
const photo = "/heroes/sunset-heroes/field.jpg";

/** Loose, double-looped pen ellipse drawn around one word. */
function Circle() {
  return (
    <svg
      viewBox="0 0 250 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={styles.circle}
    >
      <path
        className={styles.ink}
        pathLength={1}
        d="M186 16C140 -2 52 2 20 30 -6 52 14 86 92 95c74 8 140-10 150-42 7-24-22-42-80-49C120 0 82 4 46 16"
      />
    </svg>
  );
}

/** Quick brush underline under one word. */
function Underline() {
  return (
    <svg
      viewBox="0 0 300 24"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={styles.underline}
    >
      <path
        className={styles.ink}
        pathLength={1}
        d="M6 16c60-6 150-10 230-8 22 1 40 2 58 4M-8 20c40-5 80-6 118-6"
      />
    </svg>
  );
}

export default function SunsetHeroesHero() {
  return (
    <section
      className={`${styles.root} ${display.variable} ${body.variable}`}
      aria-label="Wild Collective"
    >
      {/* biome-ignore lint/performance/noImgElement: a plain image, so the block needs no image config */}
      <img
        src={photo}
        alt="Three figures running in silhouette through tall grass under a dusk sky"
        className={styles.photo}
      />
      <div className={styles.shade} aria-hidden="true" />

      <header className={styles.nav}>
        <a href="#top" className={styles.logo} aria-label="Wild Collective home">
          <span className={styles.tag}>WILD</span>
          <span className={styles.logoName}>Collective</span>
        </a>
        <button type="button" className={styles.menu} aria-label="Open menu">
          <span className={styles.menuLabel}>Menu</span>
          <span className={styles.bars} aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </header>

      <h1 className={styles.title}>
        <span className={styles.line}>
          <span className={styles.word}>We</span>{" "}
          <span className={`${styles.word} ${styles.circled}`}>
            Shape
            <Circle />
          </span>{" "}
          <span className={`${styles.word} ${styles.underlined}`}>
            Stories
            <Underline />
          </span>{" "}
          <span className={styles.word}>Into</span>
        </span>
        <span className={styles.giant}>Anthems</span>
      </h1>
    </section>
  );
}
