import { ArrowRight, Menu } from "lucide-react";
import { Inter } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import styles from "./hero.module.css";

// Inter is the closest free match to the reference's neutral grotesk (headline, giant word and nav).
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
});

export const metadata = blockMetadata("heroes", "creative-word");

const theme = {
  "--hero-bg": "#ffffff",
  "--hero-fg": "#1c1c1c",
  "--hero-muted": "#7c7c7c",
  "--hero-line": "#f1f1f1",
  "--hero-accent": "#d4ff2a",
  "--hero-accent-fg": "#1c1c1c",
  "--font-display": "var(--font-inter), system-ui, sans-serif",
  "--font-body": "var(--font-inter), system-ui, sans-serif",
} as CSSProperties;

const links = ["Home", "Studio", "Services", "Work", "Team", "Journal", "Contact"];
/** Tiny hand-drawn social marks (lucide no longer ships brand icons). */
const socials = [
  {
    label: "Facebook",
    d: "M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21z",
    fill: true,
  },
  { label: "Twitter", d: "M4 4l16 16M20 4L4 20", fill: false },
  {
    label: "Instagram",
    d: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.5-1.5v.01",
    fill: false,
  },
  {
    label: "Dribbble",
    d: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.6 9.6c5 .2 9.6-.8 13.4-4M8 4c3 3.6 5.4 9 6.4 16.4M3.3 13c4.4-2 10.4-2.6 17.5-1",
    fill: false,
  },
];

/** Rays of the burst behind the headline: fine lime lines on a ring. */
const RAYS = Array.from({ length: 150 }, (_, i) => {
  const a = (i / 150) * Math.PI * 2;
  const inner = 104 + (i % 3) * 7;
  return {
    x1: 200 + Math.cos(a) * inner,
    y1: 200 + Math.sin(a) * inner,
    x2: 200 + Math.cos(a) * 198,
    y2: 200 + Math.sin(a) * 198,
  };
});

function Logo() {
  return (
    <svg viewBox="0 0 32 32" className={styles.logo} aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="var(--hero-fg)" />
      <path
        d="M10 22 L16 9 L22 22"
        fill="none"
        stroke="var(--hero-bg)"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="18.5" r="2.4" fill="var(--hero-accent)" />
    </svg>
  );
}

export default function CreativeWordHero() {
  return (
    <section className={`${inter.variable} ${styles.root}`} style={theme}>
      <div className={styles.grid} aria-hidden="true">
        {Array.from({ length: 13 }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static decorative columns
          <span key={i} />
        ))}
      </div>

      <header className={styles.nav}>
        <a href="#top" className={styles.brand} aria-label="Avanto studio, home">
          <Logo />
        </a>
        <nav aria-label="Main" className={styles.links}>
          {links.map((l, i) => (
            <a key={l} href={`#${l.toLowerCase()}`} aria-current={i === 0 ? "page" : undefined}>
              {l}
            </a>
          ))}
        </nav>
        <a href="#contact" className={styles.cta}>
          Hire studio
          <span className={styles.ctaIcon}>
            <ArrowRight aria-hidden="true" />
          </span>
        </a>
        <button type="button" className={styles.menu} aria-label="Open menu">
          <Menu aria-hidden="true" />
        </button>
      </header>

      <ul className={styles.socials} aria-label="Social">
        {socials.map(({ label, d, fill }) => (
          <li key={label}>
            <a href={`#${label.toLowerCase()}`} className={styles.socialLink}>
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill={fill ? "currentColor" : "none"}
                stroke={fill ? "none" : "currentColor"}
                strokeWidth="2.2"
                strokeLinecap="round"
              >
                <path d={d} />
              </svg>
              {label}
            </a>
          </li>
        ))}
      </ul>

      <div className={styles.stage}>
        <svg viewBox="0 0 400 400" className={styles.burst} aria-hidden="true">
          {RAYS.map((r, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static decorative rays
            <line key={i} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} />
          ))}
        </svg>
        <span className={styles.word} aria-hidden="true">
          creative
        </span>
        <h1 className={styles.title}>
          <span className={styles.line}>We&rsquo;re a restless</span>
          <span className={styles.line}>design studio</span>
        </h1>
      </div>

      <i className={styles.dot} style={{ left: "1.6%", top: "17%" }} aria-hidden="true" />
      <i
        className={`${styles.dot} ${styles.lime}`}
        style={{ left: "1.8%", top: "27%" }}
        aria-hidden="true"
      />
      <i
        className={`${styles.dot} ${styles.lime}`}
        style={{ left: "4.1%", top: "82%" }}
        aria-hidden="true"
      />
      <i
        className={`${styles.dot} ${styles.lime}`}
        style={{ left: "26.4%", top: "30%" }}
        aria-hidden="true"
      />
      <i className={styles.dot} style={{ left: "51.4%", top: "30.8%" }} aria-hidden="true" />
      <i className={styles.dot} style={{ left: "78.3%", top: "75%" }} aria-hidden="true" />
      <i
        className={`${styles.dot} ${styles.lime}`}
        style={{ left: "83.2%", top: "21.5%" }}
        aria-hidden="true"
      />
    </section>
  );
}
