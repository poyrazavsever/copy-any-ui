import { ArrowUpRight } from "lucide-react";
import { Inter_Tight } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import styles from "./studio-strip.module.css";

const display = Inter_Tight({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--hero-font-display",
});
const body = Inter_Tight({ subsets: ["latin"], weight: ["500"], variable: "--hero-font-body" });

export const metadata = blockMetadata("heroes", "studio-strip");

const menu = ["Projects", "Services", "The Studio", "Journal", "Careers"];

/*
 * Photos, all from Unsplash (https://unsplash.com, Unsplash License):
 * 1600047509807-ba8f99d2cdde  timber-clad modern house (R ARCHITECTURE)
 * 1600607687939-ce8a6c25118c  open living room with timber wall (R ARCHITECTURE)
 * 1618221195710-dd6b41faaea6  warm living room with clerestory (Spacejoy)
 * 1613490493576-7fde63acd811  white house with pool and cantilever (Unsplash contributor)
 * 1586023492125-27b2c045efd7  yellow armchair interior (Unsplash contributor)
 * 1600585154340-be6161a56a0c  dark timber house at dusk (R ARCHITECTURE)
 */
const strip = [
  {
    id: "1600047509807-ba8f99d2cdde",
    alt: "Two-storey house with a timber-clad volume under a clear sky",
    h: "tall",
  },
  {
    id: "1600607687939-ce8a6c25118c",
    alt: "Open-plan living room with a timber wall and grey sofa",
    h: "low",
  },
  {
    id: "1618221195710-dd6b41faaea6",
    alt: "Warm living room lit by a long clerestory window",
    h: "mid",
  },
  {
    id: "1613490493576-7fde63acd811",
    alt: "White concrete house with a deep cantilevered roof over a pool",
    h: "low",
  },
  {
    id: "1586023492125-27b2c045efd7",
    alt: "Bright interior with a yellow armchair and framed print",
    h: "mid",
  },
  {
    id: "1600585154340-be6161a56a0c",
    alt: "Dark timber house with glowing windows at dusk",
    h: "edge",
  },
] as const;

export default function StudioStripHero() {
  return (
    <section className={`${display.variable} ${body.variable} ${styles.root}`}>
      <header className={styles.nav}>
        <a href="/blocks/heroes/studio-strip" className={styles.logo} aria-label="Halde, home">
          halde
        </a>
        <nav aria-label="Main">
          <ul className={styles.menu}>
            {menu.map((item) => (
              <li key={item}>
                <a href={`#${item.toLowerCase().replace(" ", "-")}`}>{item}</a>
              </li>
            ))}
          </ul>
        </nav>
        <a href="#contact" className={styles.contact}>
          Contact
          <ArrowUpRight aria-hidden="true" size={14} strokeWidth={1.75} />
        </a>
      </header>

      <h1 className={styles.headline}>
        <span className={styles.word}>The</span> <span className={styles.word}>Studio</span>
      </h1>

      <ul className={styles.strip}>
        {strip.map((p, i) => (
          <li key={p.id} className={styles.tile} data-h={p.h} style={{ "--i": i } as CSSProperties}>
            {/* biome-ignore lint/performance/noImgElement: a plain image, so the block needs no image config */}
            <img src={`https://images.unsplash.com/photo-${p.id}?w=2000&q=80`} alt={p.alt} />
          </li>
        ))}
      </ul>
    </section>
  );
}
