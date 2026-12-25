import { ArrowUpRight } from "lucide-react";
import { Inter_Tight } from "next/font/google";
import type { CSSProperties } from "react";
import styles from "./studio-strip.module.css";

const display = Inter_Tight({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--hero-font-display",
});
const body = Inter_Tight({ subsets: ["latin"], weight: ["500"], variable: "--hero-font-body" });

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
    src: "/blocks/studio-strip/timber-house.webp",
    alt: "Two-storey house with a timber-clad volume under a clear sky",
    h: "tall",
  },
  {
    src: "/blocks/studio-strip/timber-wall.webp",
    alt: "Open-plan living room with a timber wall and grey sofa",
    h: "low",
  },
  {
    src: "/blocks/studio-strip/clerestory.webp",
    alt: "Warm living room lit by a long clerestory window",
    h: "mid",
  },
  {
    src: "/blocks/studio-strip/cantilever.webp",
    alt: "White concrete house with a deep cantilevered roof over a pool",
    h: "low",
  },
  {
    src: "/blocks/studio-strip/yellow-armchair.webp",
    alt: "Bright interior with a yellow armchair and framed print",
    h: "mid",
  },
  {
    src: "/blocks/studio-strip/house-at-dusk.webp",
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
          <li
            key={p.src}
            className={styles.tile}
            data-h={p.h}
            style={{ "--i": i } as CSSProperties}
          >
            {/* biome-ignore lint/performance/noImgElement: a plain image, so the block needs no image config */}
            <img src={p.src} alt={p.alt} />
          </li>
        ))}
      </ul>
    </section>
  );
}
