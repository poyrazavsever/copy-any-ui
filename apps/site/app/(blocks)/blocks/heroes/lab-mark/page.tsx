import { ArrowUpRight, ChevronDown } from "lucide-react";
import { Inter, Oswald, Ubuntu } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./lab-mark.module.css";

const display = Ubuntu({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-display" });
const numeral = Oswald({ subsets: ["latin"], weight: "700", variable: "--font-numeral" });
const body = Inter({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-body" });

export const metadata = blockMetadata("heroes", "lab-mark");

// AI-generated figure (no real person), shot on a white backdrop so a multiply blend lets it
// sit on both the page and the grey block without a cut-out file.
const PHOTO = "/heroes/lab-mark/figure.jpg";

/** Letters double as React keys, so keep them unique. */
const word = "shel";

const delay = (i: number) => ({ "--i": i }) as CSSProperties;

function Mark() {
  return (
    <svg className={s.mark} viewBox="0 0 34 22" fill="currentColor" aria-hidden="true">
      <rect x="0" y="9.5" width="13" height="3" />
      <rect x="5" y="4.5" width="3" height="13" />
      <path d="M22.5 5.2 27 2h2.6v18h-3.2V6.4l-3.9 2.7z" />
    </svg>
  );
}

export default function LabMarkHero() {
  return (
    <section
      className={`${s.hero} ${display.variable} ${numeral.variable} ${body.variable}`}
      aria-labelledby="lab-mark-title"
    >
      <nav className={s.nav} aria-label="Main">
        <a href="#top" className={s.brand} aria-label="Plus One outerwear, home">
          <Mark />
        </a>
        <a href="#projects" className={`${s.link} ${s.linkLeft}`}>
          Projects
        </a>
        <ul className={s.links}>
          <li>
            <a href="#aw26" className={s.link}>
              AW26
            </a>
          </li>
          <li>
            <a href="#shop" className={s.link}>
              Shop
            </a>
          </li>
          <li>
            <a href="#new" className={s.link}>
              New drops
              <ChevronDown className={s.chev} strokeWidth={3} aria-hidden="true" />
            </a>
          </li>
        </ul>
        <button type="button" className={s.menu} aria-label="Open menu">
          <span />
          <span />
          <span />
        </button>
      </nav>

      <div className={s.block} aria-hidden="true" />

      {/* biome-ignore lint/performance/noImgElement: plain <img> so the multiply blend reaches the page */}
      <img
        className={s.photo}
        src={PHOTO}
        alt="A person in a black technical shell jacket, bucket hat and face mask, hands in the pockets"
      />

      <h1 id="lab-mark-title" className={s.word}>
        <span className="sr-only">shell. Outerwear by Plus One</span>
        <span aria-hidden="true">
          {[...word].map((ch, i) => (
            <span key={ch} className={s.letter} style={delay(i)}>
              {ch}
            </span>
          ))}
          <span className={s.letter} style={delay(word.length)}>
            l.
          </span>
        </span>
      </h1>

      <p className={s.number} aria-hidden="true">
        026
      </p>

      <p className={s.caption}>
        <span>N-Unit</span>
        <span>Shells for</span>
        <span>weather 2026</span>
      </p>

      <a href="#collection" className={s.go} aria-label="See the collection">
        <ArrowUpRight strokeWidth={1.5} aria-hidden="true" />
      </a>
    </section>
  );
}
