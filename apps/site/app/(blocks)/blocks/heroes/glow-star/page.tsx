import { ArrowRight, ArrowUpRight, ChevronDown, Globe } from "lucide-react";
import { Inter_Tight, Outfit } from "next/font/google";
import type { CSSProperties, ReactNode } from "react";
import { blockMetadata } from "@/lib/seo";
import styles from "./glow-star.module.css";

export const metadata = blockMetadata("heroes", "glow-star");

const display = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-glow-display",
});
const body = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-glow-body",
});

const links = [
  { label: "Home", active: true },
  { label: "About" },
  { label: "Markets", menu: true },
  { label: "Journal", count: 3 },
  { label: "Pricing" },
];

/* Invented coin glyphs, simple strokes on 24px boxes. */
const coinGlyphs: ReactNode[] = [
  <path key="a" d="M12 5l7 7-7 7-7-7z M12 9l3 3-3 3-3-3z" />,
  <path key="b" d="M6 9a4 4 0 0 1 4-4h5 M18 15a4 4 0 0 1-4 4H9 M15 3l2 2-2 2 M9 17l-2 2 2 2" />,
  <path key="c" d="M8 8h0 M12 8h0 M16 8h0 M8 12h0 M12 12h0 M16 12h0 M8 16h0 M12 16h0 M16 16h0" />,
  <path key="d" d="M9 6v12 M9 6h4.5a3 3 0 0 1 0 6H9 M9 12h5a3 3 0 0 1 0 6H9 M11 4v2 M11 18v2" />,
  <path key="e" d="M6 6l12 12 M18 6L6 18" />,
  <path key="f" d="M12 4l5 6-5 3-5-3z M7 13l5 7 5-7-5 3z" />,
  <path key="g" d="M12 5v14 M5 12h14 M7 7l10 10 M17 7L7 17" />,
  <path key="h" d="M6 7h12l-2 3H4z M8 13h12l-2 3H6z" />,
];

/* Faint stars scattered above the glow: [left %, top %, size px]. */
const dust: [number, number, number][] = [
  [37, 16, 2],
  [44, 9, 1.5],
  [52, 6, 2],
  [58, 12, 1.5],
  [63, 18, 2],
  [41, 26, 1.5],
  [55, 22, 1.5],
  [61, 28, 2],
  [34, 31, 1.5],
  [47, 18, 1],
  [66, 9, 1.5],
  [39, 38, 1],
  [64, 38, 1.5],
  [50, 30, 1],
  [31, 22, 1],
  [69, 24, 1],
];

function LogoMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={styles.logoMark}>
      <g fill="currentColor">
        <rect x="13" y="3" width="6" height="6" rx="1.5" />
        <rect x="13" y="23" width="6" height="6" rx="1.5" />
        <rect x="3" y="13" width="6" height="6" rx="1.5" />
        <rect x="23" y="13" width="6" height="6" rx="1.5" />
        <rect x="8" y="8" width="5" height="5" rx="1.2" />
        <rect x="19" y="8" width="5" height="5" rx="1.2" />
        <rect x="8" y="19" width="5" height="5" rx="1.2" />
        <rect x="19" y="19" width="5" height="5" rx="1.2" />
      </g>
    </svg>
  );
}

function Spark({ points }: { points: string }) {
  const id = `spark-${points.length}`;
  return (
    <svg viewBox="0 0 80 50" className={styles.spark} aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--hero-accent)" stopOpacity="0.75" />
          <stop offset="1" stopColor="var(--hero-accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,50 ${points} 80,50`} fill={`url(#${id})`} />
      <polyline points={points} fill="none" stroke="var(--hero-accent)" strokeWidth="1.4" />
    </svg>
  );
}

function PriceCard(props: {
  side: "left" | "right";
  ticker: string;
  glyph: ReactNode;
  price: string;
  change: string;
  up: boolean;
  points: string;
}) {
  return (
    <article
      className={`${styles.card} ${props.side === "left" ? styles.cardLeft : styles.cardRight}`}
      aria-label={`${props.ticker} price`}
    >
      <div className={styles.cardHead}>
        <span className={styles.cardCoin}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {props.glyph}
          </svg>
        </span>
        <span className={styles.cardTicker}>{props.ticker}</span>
        <ArrowUpRight className={styles.cardArrow} aria-hidden="true" />
      </div>
      <div className={styles.cardBody}>
        <div>
          <p className={styles.cardPrice}>{props.price}</p>
          <p className={props.up ? styles.up : styles.down}>
            {props.up ? "↑" : "↓"} {props.change}
          </p>
        </div>
        <Spark points={props.points} />
      </div>
    </article>
  );
}

export default function GlowStarHero() {
  return (
    <section
      className={`${styles.root} ${display.variable} ${body.variable}`}
      aria-label="Lumora digital assets"
    >
      <div className={styles.sky} aria-hidden="true">
        <div className={styles.orbit} />
        <div className={styles.halo} />
        <div className={styles.ring} />
        <div className={styles.ringGlow} />
        {dust.map(([x, y, s]) => (
          <span
            key={`${x}-${y}`}
            className={styles.dust}
            style={{ left: `${x}%`, top: `${y}%`, width: s, height: s } as CSSProperties}
          />
        ))}
        <div className={styles.star}>
          <div className={styles.streaks} />
          <svg viewBox="0 0 200 300" className={styles.starShape} aria-hidden="true">
            <defs>
              <radialGradient id="glow-star-fill" cx="50%" cy="50%" r="50%">
                <stop offset="0" stopColor="var(--hero-star-core)" />
                <stop offset="0.3" stopColor="var(--hero-star-core)" />
                <stop offset="0.7" stopColor="var(--hero-star-mid)" />
                <stop offset="1" stopColor="var(--hero-accent)" stopOpacity="0.5" />
              </radialGradient>
            </defs>
            <path
              d="M100 0 C106 95 112 140 200 150 C112 160 106 205 100 300 C94 205 88 160 0 150 C88 140 94 95 100 0Z"
              fill="url(#glow-star-fill)"
            />
          </svg>
        </div>
      </div>

      <ul className={styles.coins} aria-hidden="true">
        {coinGlyphs.map((g, i) => (
          <li
            key={`coin-${i.toString()}`}
            className={`${styles.coin} ${i === 3 || i === 4 ? styles.coinLit : ""}`}
            style={{ "--i": i } as CSSProperties}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {g}
            </svg>
          </li>
        ))}
      </ul>

      <header className={styles.nav}>
        <a href="#top" className={styles.logo} aria-label="Lumora home">
          <LogoMark />
          <span>Lumora</span>
        </a>
        <nav aria-label="Main" className={styles.links}>
          {links.map((l) => (
            <a
              key={l.label}
              href={`#${l.label.toLowerCase()}`}
              className={l.active ? styles.active : undefined}
              aria-current={l.active ? "page" : undefined}
            >
              {l.label}
              {l.menu && <ChevronDown className={styles.chev} aria-hidden="true" />}
              {l.count && <sup className={styles.count}>{l.count}</sup>}
            </a>
          ))}
        </nav>
        <div className={styles.navEnd}>
          <button type="button" className={styles.lang}>
            <Globe className={styles.globe} aria-hidden="true" />
            EN
            <ChevronDown className={styles.chev} aria-hidden="true" />
          </button>
          <a href="#login" className={styles.login}>
            Login / Register
          </a>
        </div>
      </header>

      <div className={styles.content}>
        <h1 className={styles.title}>
          <span className={styles.rise} style={{ animationDelay: "0.25s" }}>
            Digital assets, made
          </span>
          <span className={styles.rise} style={{ animationDelay: "0.38s" }}>
            clear for everyone
          </span>
        </h1>
        <p className={`${styles.lede} ${styles.rise}`} style={{ animationDelay: "0.5s" }}>
          Trade, hold and grow your coins on one calm platform built for speed, safety and plain
          numbers you can trust.
        </p>
        <div className={`${styles.actions} ${styles.rise}`} style={{ animationDelay: "0.62s" }}>
          <a href="#start" className={styles.primary}>
            Get Started <ArrowRight className={styles.btnIcon} aria-hidden="true" />
          </a>
          <a href="#contact" className={styles.secondary}>
            Contact Us
          </a>
        </div>
      </div>

      <div className={styles.cards}>
        <PriceCard
          side="left"
          ticker="NVA"
          glyph={coinGlyphs[5]}
          price="$2,914.40"
          change="3.18 %"
          up
          points="0,30 8,26 14,18 20,22 26,10 32,16 38,8 44,20 50,14 56,22 62,18 70,26 80,20"
        />
        <PriceCard
          side="right"
          ticker="SOLR"
          glyph={coinGlyphs[3]}
          price="$84,206.75"
          change="1.42 %"
          up={false}
          points="0,22 8,30 14,24 22,16 28,10 34,14 40,8 48,18 54,24 60,20 66,28 74,26 80,32"
        />
      </div>
    </section>
  );
}
