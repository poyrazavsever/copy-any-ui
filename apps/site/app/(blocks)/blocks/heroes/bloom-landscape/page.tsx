import { Flower2, Heart, Leaf } from "lucide-react";
import { Figtree, Newsreader } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import styles from "./bloom.module.css";

export const metadata = blockMetadata("heroes", "bloom-landscape");

const display = Newsreader({
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
  variable: "--font-bloom-display",
});
const body = Figtree({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-bloom-body" });

// Photo: sunlit alpine meadow with wildflowers, via Unsplash (photo-1434725039720-aaad6dd32dfe).
const photo = "https://images.unsplash.com/photo-1434725039720-aaad6dd32dfe?w=2000&q=80";

const links = ["Home", "About", "Retreats", "Practices", "Journal", "Contact"];
const features = [
  { icon: Leaf, label: "Rest" },
  { icon: Heart, label: "Move" },
  { icon: Flower2, label: "Nourish" },
];

function LogoMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={styles.logoMark}>
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d="M24 38c-5-6-5-17 0-27 5 10 5 21 0 27Z" />
        <path d="M23 38c-8-1-14-8-15-18 8 2 13 8 15 18Z" />
        <path d="M25 38c8-1 14-8 15-18-8 2-13 8-15 18Z" />
        <path d="M22 39c-6 1-12-1-17-6 5-2 11-1 17 6Z" />
        <path d="M26 39c6 1 12-1 17-6-5-2-11-1-17 6Z" />
      </g>
    </svg>
  );
}

export default function BloomLandscapeHero() {
  return (
    <section
      className={`${styles.root} ${display.variable} ${body.variable}`}
      aria-label="Fernlea wellness"
    >
      {/* biome-ignore lint/performance/noImgElement: a plain image, so the block needs no image config */}
      <img
        src={photo}
        alt="Sunlit mountain meadow dotted with wildflowers"
        className={styles.photo}
      />
      <div className={styles.wash} aria-hidden="true" />

      <header className={styles.nav}>
        <a href="#top" className={styles.logo} aria-label="Fernlea home">
          <LogoMark />
          <span className={styles.logoName}>fernlea</span>
        </a>
        <nav aria-label="Main" className={styles.links}>
          {links.map((l, i) => (
            <a key={l} href={`#${l.toLowerCase()}`} className={i === 0 ? styles.active : undefined}>
              {l}
            </a>
          ))}
        </nav>
        <a href="#join" className={styles.navCta}>
          Join Fernlea
        </a>
      </header>

      <div className={styles.content}>
        <h1 className={styles.title}>
          <span className={styles.rise} style={{ animationDelay: "0.2s" }}>
            Slow living that
          </span>
          <span className={styles.rise} style={{ animationDelay: "0.32s" }}>
            brings you <em>home.</em>
          </span>
        </h1>
        <p className={`${styles.lede} ${styles.rise}`} style={{ animationDelay: "0.44s" }}>
          Find quiet rituals, seasonal nourishment, and gentle guidance for a calmer, steadier you.
        </p>
        <div className={`${styles.actions} ${styles.rise}`} style={{ animationDelay: "0.56s" }}>
          <a href="#retreats" className={styles.primary}>
            See retreats
          </a>
          <a href="#approach" className={styles.secondary}>
            Our approach
          </a>
        </div>
      </div>

      <ul className={`${styles.tiles} ${styles.rise}`} style={{ animationDelay: "0.7s" }}>
        {features.map(({ icon: Icon, label }) => (
          <li key={label} className={styles.tile}>
            <Icon aria-hidden="true" className={styles.tileIcon} strokeWidth={1} />
            <span>{label}</span>
          </li>
        ))}
      </ul>

      <a href="#explore" className={`${styles.scroll} ${styles.fade}`}>
        <span>Scroll to explore</span>
        <span className={styles.scrollRing} aria-hidden="true">
          <span className={styles.scrollDot} />
        </span>
      </a>
    </section>
  );
}
