import { ArrowDownRight } from "lucide-react";
import { Instrument_Serif, Inter_Tight } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import s from "./spaces-serif.module.css";

export const metadata = blockMetadata("heroes", "spaces-serif");

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--ss-display",
});
const body = Inter_Tight({ subsets: ["latin"], weight: ["400", "500"], variable: "--ss-body" });

// Photo: modern house with timber-clad volume and grey canopy, via Unsplash
// (photo-1600047509807-ba8f99d2cdde). The sky is cut away with a clip-path traced on the roofline.
const PHOTO = "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=2000&q=80";

const words = ["Houses", "that", "last"];

function LogoMark() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={s.mark}>
      <path d="M2 18V8l8-6 8 6v10" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8 18v-6h4v6" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export default function SpacesSerifHero() {
  return (
    <section
      className={`${s.root} ${display.variable} ${body.variable}`}
      aria-label="Morrow Bricks"
    >
      <div className={s.grid} aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      <header className={s.nav}>
        <a href="#top" className={s.logo} aria-label="Morrow Bricks home">
          <LogoMark />
          <span>Morrow Bricks</span>
        </a>
        <button type="button" className={s.menu}>
          Menu
        </button>
      </header>

      <h1 className={s.title}>
        {words.map((w, i) => (
          <span
            key={w}
            className={i === 1 ? `${s.word} ${s.italic}` : s.word}
            style={{ animationDelay: `${0.12 + i * 0.1}s` }}
          >
            {w}
          </span>
        ))}
      </h1>

      <div className={s.stage}>
        {/* biome-ignore lint/performance/noImgElement: a plain image, so the block needs no image config */}
        <img
          src={PHOTO}
          alt="Modern two-storey house with a timber-clad upper volume, white render and a grey canopy over the entrance"
          className={s.photo}
        />
      </div>

      <div className={s.aside}>
        <p className={s.copy}>
          We develop homes in brick, timber and concrete that stay calm, honest and well made, from
          the first plot survey to the last key handed over.
        </p>
        <a href="#projects" className={s.cta}>
          View homes
          <span className={s.ctaIcon} aria-hidden="true">
            <ArrowDownRight size={12} strokeWidth={2} />
          </span>
        </a>
      </div>
    </section>
  );
}
