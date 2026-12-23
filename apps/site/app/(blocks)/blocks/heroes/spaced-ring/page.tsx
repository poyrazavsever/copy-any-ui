import { ArrowRight, ShieldCheck } from "lucide-react";
import { Inter, Orbitron } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import styles from "./spaced-ring.module.css";

const display = Orbitron({
  weight: ["600", "700"],
  subsets: ["latin"],
  variable: "--font-sr-display",
});
const body = Inter({ subsets: ["latin"], variable: "--font-sr-body" });

export const metadata = blockMetadata("heroes", "spaced-ring");

const links = ["Why OrvexVPN?", "Pricing", "Help", "Partners", "Journal"];
const letters = ["O", "R", "V", "E", "X"];

export default function SpacedRingHero() {
  return (
    <section
      className={`${styles.hero} ${display.variable} ${body.variable}`}
      aria-labelledby="spaced-ring-title"
    >
      <div className={styles.sky} aria-hidden="true">
        <div className={styles.ring}>
          <div className={styles.ringGlow} />
        </div>
        <div className={styles.comet} />
        <div className={styles.cometHaze} />
        <div className={styles.innerArc} />
      </div>

      <header className={styles.navWrap}>
        <nav className={styles.nav} aria-label="Main">
          <a href="#top" className={styles.logo}>
            ORVEXVPN
          </a>
          <ul className={styles.links}>
            {links.map((l) => (
              <li key={l}>
                <a href={`#${l.toLowerCase().replace(/[^a-z]/g, "")}`}>{l}</a>
              </li>
            ))}
          </ul>
          <div className={styles.navEnd}>
            <button type="button" className={styles.lang} aria-label="Language: English">
              EN
            </button>
            <a href="#login" className={styles.login}>
              Log in
            </a>
            <a href="#get" className={styles.navCta}>
              Get OrvexVPN
            </a>
          </div>
        </nav>
      </header>

      <div className={styles.content}>
        <h1 id="spaced-ring-title" className={styles.word}>
          <span className={styles.srOnly}>Orvex</span>
          {letters.map((ch, i) => (
            <span key={ch} aria-hidden="true" style={{ "--i": i } as CSSProperties}>
              {ch}
            </span>
          ))}
        </h1>
        <p className={styles.tagline}>Privacy that stays out of the way</p>
        <a href="#get" className={styles.cta}>
          <span>Get OrvexVPN</span>
          <span className={styles.ctaIcon} aria-hidden="true">
            <ArrowRight size={18} strokeWidth={2} />
          </span>
        </a>
        <p className={styles.note}>
          <ShieldCheck size={16} strokeWidth={1.75} aria-hidden="true" />
          Full refund within 30 days
        </p>
      </div>
    </section>
  );
}
