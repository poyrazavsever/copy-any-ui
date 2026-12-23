import { Anton, Inter } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import styles from "./profile.module.css";

export const metadata = blockMetadata("heroes", "profile-letters");

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-profile-display" });
const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-profile-body",
});

// Photo: AI-generated side profile (young man, natural curls, cream knit) on a near-white backdrop.
const photo = "/heroes/profile-letters/profile.jpg";

const links = [
  { label: "Home", current: true },
  { label: "Projects", current: false },
  { label: "Service", current: false },
];

export default function ProfileLettersHero() {
  return (
    <section
      className={`${styles.root} ${display.variable} ${body.variable}`}
      aria-label="Vaelle hair studio"
    >
      <header className={styles.nav}>
        <a href="#top" className={styles.wordmark}>
          Vaelle
        </a>
        <nav aria-label="Main" className={styles.links}>
          {links.map((link) => (
            <a
              key={link.label}
              href={`#${link.label.toLowerCase()}`}
              className={styles.link}
              aria-current={link.current ? "page" : undefined}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <a href="#book" className={styles.book}>
          Book
        </a>
      </header>

      <div className={styles.stage}>
        {/* The word layer is masked by the photo's own light backdrop, so the letters read as sitting behind her. */}
        <div className={styles.wordLayer}>
          <h1 className={styles.word}>
            <span aria-hidden="true" className={styles.letters}>
              Texture
            </span>
            <span className={styles.srOnly}>Vaelle, a hair studio for natural texture</span>
          </h1>
        </div>
        {/* biome-ignore lint/performance/noImgElement: a plain image, so the block needs no image config */}
        <img
          src={photo}
          alt="Side profile of a young man with tall natural curls in a cream knit sweater"
          className={styles.photo}
        />
      </div>
    </section>
  );
}
