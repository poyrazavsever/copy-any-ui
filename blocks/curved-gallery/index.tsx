import { IBM_Plex_Mono, Inter } from "next/font/google";
import type { CSSProperties } from "react";
import styles from "./curved-gallery.module.css";

const display = IBM_Plex_Mono({ subsets: ["latin"], weight: "600", variable: "--font-cg-display" });
const body = Inter({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-cg-body" });

// Houses, all via Unsplash (photo ids in block.json).
const houses = [
  {
    src: "/blocks/curved-gallery/pool-terrace.webp",
    alt: "Low house with a lit pool terrace at dusk",
  },
  {
    src: "/blocks/curved-gallery/black-timber.webp",
    alt: "Black timber house with a glazed corner under a gum tree",
  },
  { src: "/blocks/curved-gallery/white-cube.webp", alt: "White cubic house with deep-set windows" },
  {
    src: "/blocks/curved-gallery/glass-cantilever.webp",
    alt: "Cantilevered glass house glowing at dusk",
  },
  { src: "/blocks/curved-gallery/long-pool.webp", alt: "White villa with a long pool and palms" },
  {
    src: "/blocks/curved-gallery/pale-stone.webp",
    alt: "Pale stone house with a lit path at night",
  },
  { src: "/blocks/curved-gallery/red-cedar.webp", alt: "House clad in white render and red cedar" },
  { src: "/blocks/curved-gallery/white-steps.webp", alt: "White house stepping down to a pool" },
  {
    src: "/blocks/curved-gallery/palms-at-dusk.webp",
    alt: "Single-storey house with palms at dusk",
  },
];

/** The ring repeats the set three times so the curve is always full while it drifts. */
const ring = [...houses, ...houses, ...houses];
const STEP = 360 / ring.length;

const links = ["Work", "Studio", "Journal"];

const at = (i: number) => ({ "--i": i }) as CSSProperties;

export default function CurvedGalleryHero() {
  return (
    <section
      className={`${styles.root} ${display.variable} ${body.variable}`}
      aria-labelledby="cg-title"
    >
      <div className={styles.backdrop} aria-hidden="true" />

      <header className={styles.nav}>
        <a href="#top" className={styles.logo} aria-label="Mesa Forma home">
          <svg viewBox="0 0 32 32" aria-hidden="true" className={styles.mark}>
            {/* A mesa: flat-topped block with an arched opening cut through it. */}
            <path d="M4 27V11.5L9 6h14l5 5.5V27h-7v-7a5 5 0 0 0-10 0v7Z" fill="currentColor" />
          </svg>
          <span className={styles.wordmark}>Mesa Forma</span>
        </a>
        <nav aria-label="Main" className={styles.links}>
          {links.map((l) => (
            <a key={l} href={`#${l.toLowerCase()}`}>
              {l}
            </a>
          ))}
        </nav>
        <a href="#contact" className={styles.collab}>
          Collaborate
        </a>
      </header>

      <div className={styles.copy}>
        <h1 id="cg-title" className={styles.title} style={at(0)}>
          Mesa Forma
        </h1>
        <p className={styles.lede} style={at(1)}>
          Quiet architecture and interiors for homes
          <br /> shaped by the light and land around them.
        </p>
        <div className={styles.ctas} style={at(2)}>
          <a href="#work" className={styles.primary}>
            Projects
          </a>
          <a href="#method" className={styles.secondary}>
            Method
          </a>
        </div>
      </div>

      <div className={styles.stage}>
        <ul className={styles.ring} aria-label="Selected houses">
          {ring.map((h, i) => (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: the set repeats on purpose
              key={`${h.src}-${i}`}
              className={styles.card}
              style={{ "--a": `${i * STEP}deg` } as CSSProperties}
              aria-hidden={i >= houses.length ? true : undefined}
            >
              {/* Photos: via Unsplash, ids listed in `houses` above. */}
              {/* biome-ignore lint/performance/noImgElement: a plain image, so the block needs no image config */}
              <img src={h.src} alt={h.alt} loading="lazy" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
