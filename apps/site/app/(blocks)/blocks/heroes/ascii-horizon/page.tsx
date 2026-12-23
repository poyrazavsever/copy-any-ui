import { ArrowUpRight, Asterisk, ChevronLeft, Hash, Percent } from "lucide-react";
import { Doto, Inter } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import styles from "./ascii.module.css";
import { AsciiField } from "./ascii-field";

export const metadata = blockMetadata("heroes", "ascii-horizon");

const display = Doto({ subsets: ["latin"], weight: ["600"], variable: "--font-ascii-display" });
const body = Inter({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-ascii-body" });

const links = ["Home", "Models", "Research", "Contact"];
const stats = [
  { icon: ChevronLeft, value: "84ms", label: "Median latency" },
  { icon: Percent, value: "99.98%", label: "Service uptime" },
  { icon: Asterisk, value: "24/7", label: "Agent runtime" },
  { icon: Hash, value: "1.6M", label: "Token context" },
];

function LogoMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.logoMark}>
      <path
        fill="currentColor"
        d="M12 2.5 14.2 8l5.9-.6-3.7 4.6 3.7 4.6-5.9-.6L12 21.5 9.8 16l-5.9.6L7.6 12 3.9 7.4l5.9.6Z"
      />
      <circle cx="12" cy="12" r="2.6" className={styles.logoHole} />
    </svg>
  );
}

export default function AsciiHorizonHero() {
  return (
    <section
      className={`${styles.root} ${display.variable} ${body.variable}`}
      aria-label="Halcyn AI platform"
    >
      <div className={styles.sky} aria-hidden="true" />
      <AsciiField />
      <div className={styles.horizon} aria-hidden="true">
        <div className={styles.planet} />
        <div className={styles.ridge} />
      </div>
      <div className={styles.grain} aria-hidden="true" />

      <header className={styles.nav}>
        <a href="#top" className={styles.logo} aria-label="Halcyn home">
          <LogoMark />
        </a>
        <nav aria-label="Primary" className={styles.pill}>
          {links.map((l, i) => (
            <a
              key={l}
              href="#top"
              className={i === 0 ? styles.linkActive : styles.link}
              aria-current={i === 0 ? "page" : undefined}
            >
              {l}
            </a>
          ))}
        </nav>
        <a href="#top" className={styles.signIn}>
          Sign in
        </a>
      </header>

      <div className={styles.center}>
        <h1 className={styles.title}>
          <span className={styles.line}>Reasoning That</span>
          <span className={styles.line}>Learns In Place</span>
        </h1>
        <p className={styles.lede}>
          Ship agents that plan, adapt and work together on a modular AI platform built for real
          production loads.
        </p>
        <a href="#top" className={styles.cta}>
          Start building
          <ArrowUpRight className={styles.ctaIcon} aria-hidden="true" strokeWidth={2} />
        </a>
      </div>

      <ul className={styles.stats}>
        {stats.map(({ icon: Icon, value, label }) => (
          <li key={label} className={styles.stat}>
            <Icon className={styles.statIcon} aria-hidden="true" strokeWidth={1.6} />
            <span className={styles.statValue}>{value}</span>
            <span className={styles.statLabel}>{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
