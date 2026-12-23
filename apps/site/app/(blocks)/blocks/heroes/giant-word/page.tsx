import { MoveRight, Send } from "lucide-react";
import { Archivo, Inter, Pinyon_Script } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./giant-word.module.css";

const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display" });
const body = Inter({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-body",
});
const script = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--font-script" });

export const metadata = blockMetadata("heroes", "giant-word");

// Photo: Karsten Winegeart on Unsplash, "Modern black cabin in Vík" (https://unsplash.com/photos/y-RquUrvyO0)
const PHOTO = "https://images.unsplash.com/photo-1790302798119-49a36639e529?w=2000&q=80";

const pages = ["Home", "About", "Projects", "Journal", "Pricing"];
/** Letters double as React keys, so keep them unique. */
const word = "UMBRA";
const facts: [string, string][] = [
  ["Studio:", "Halvard architects"],
  ["Architects:", "Ines Varga, Tomas Lind"],
  ["Location:", "Vík, Iceland"],
  ["Area:", "96 m²"],
  ["Year:", "2024"],
  ["Category:", "Private houses"],
];
/** Hotspots on the building, in the photo's own coordinates (percent of the stage). */
const hotspots = [
  { x: 50.5, y: 33.5 },
  { x: 59, y: 52 },
];

const delay = (i: number) => ({ "--i": i }) as CSSProperties;

function Mark() {
  return (
    <svg className={s.brandMark} viewBox="0 0 30 30" fill="currentColor" aria-hidden="true">
      <rect x="0" y="0" width="8" height="8" rx="1.5" />
      <rect x="11" y="0" width="8" height="8" rx="1.5" />
      <rect x="22" y="0" width="8" height="8" rx="1.5" />
      <rect x="0" y="11" width="8" height="8" rx="1.5" />
      <rect x="11" y="11" width="8" height="8" rx="4" />
      <rect x="22" y="11" width="8" height="8" rx="1.5" />
      <rect x="0" y="22" width="8" height="8" rx="1.5" />
      <rect x="11" y="22" width="8" height="8" rx="1.5" />
      <rect x="22" y="22" width="8" height="8" rx="1.5" />
    </svg>
  );
}

function Camera() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
    </svg>
  );
}

export default function GiantWordHero() {
  return (
    <section
      className={`${s.hero} ${display.variable} ${body.variable} ${script.variable}`}
      aria-labelledby="giant-word-title"
    >
      {/* Back copy of the photo: the word sits on top of it. */}
      <div className={s.stage} aria-hidden="true">
        {/* biome-ignore lint/performance/noImgElement: plain <img> keeps both photo copies pixel-identical */}
        <img className={s.photo} src={PHOTO} alt="" />
      </div>

      <h1 id="giant-word-title" className={s.word}>
        <span className="sr-only">Umbra cabin, a private house by Halvard architects</span>
        <span aria-hidden="true">
          {[...word].map((ch, i) => (
            <span key={ch} className={s.letter} style={delay(i)}>
              {ch}
            </span>
          ))}
        </span>
      </h1>

      {/* Front copy, clipped to the building, so the house stands in front of the word. */}
      <div className={`${s.stage} ${s.front}`}>
        {/* biome-ignore lint/performance/noImgElement: plain <img> keeps both photo copies pixel-identical */}
        <img
          className={s.photo}
          src={PHOTO}
          alt="A black timber cabin with a metal gable roof on an ochre plain under a grey sky"
        />
        {hotspots.map((h, i) => (
          <span
            key={`${h.x}-${h.y}`}
            className={s.dot}
            style={{ left: `${h.x}%`, top: `${h.y}%`, ...delay(i) }}
            aria-hidden="true"
          />
        ))}
      </div>

      <div className={s.veil} aria-hidden="true" />
      <span className={`${s.disc} ${s.discA}`} aria-hidden="true" />
      <span className={`${s.disc} ${s.discB}`} aria-hidden="true" />
      <span className={`${s.disc} ${s.discC}`} aria-hidden="true" />

      <p className={s.script} aria-hidden="true">
        cabin
      </p>

      <nav className={s.nav} aria-label="Main">
        <ul className={s.pills}>
          {pages.map((p, i) => (
            <li key={p}>
              <a
                href="#top"
                className={`${s.pill} ${i === 0 ? s.pillActive : ""}`}
                aria-current={i === 0 ? "page" : undefined}
              >
                {p}
              </a>
            </li>
          ))}
        </ul>
        <a href="#top" className={s.brand} aria-label="Halvard architects, home">
          <Mark />
          <span className={s.brandName}>
            <span>HALVARD</span>
            <span>architects</span>
          </span>
        </a>
        <div className={s.navRight}>
          <a href="#contacts" className={s.navLink}>
            Contacts
          </a>
          <a href="#start" className={s.navLink}>
            Start a project
            <MoveRight className={s.arrow} strokeWidth={1.25} aria-hidden="true" />
          </a>
        </div>
      </nav>

      <p className={`${s.label} ${s.labelStudio}`}>Halvard architects</p>
      <p className={`${s.label} ${s.labelYear}`}>
        2026
        <br />
        Architecture with intent
      </p>
      <ul className={s.traits}>
        <li>— Compact</li>
        <li>— Sheltered</li>
        <li>— Minimal</li>
      </ul>

      <aside className={s.card} aria-label="Project facts">
        <span className={s.cardPin} aria-hidden="true" />
        <dl className={s.facts}>
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </aside>

      <ul className={s.socials} aria-label="Social">
        <li>
          <a href="#be" className={s.social} aria-label="Behance">
            Bē
          </a>
        </li>
        <li>
          <a href="#tg" className={s.social} aria-label="Telegram">
            <Send strokeWidth={2} aria-hidden="true" />
          </a>
        </li>
        <li>
          <a href="#ig" className={s.social} aria-label="Instagram">
            <Camera />
          </a>
        </li>
      </ul>

      <div className={s.columns}>
        <p>
          Quiet minimalism on the southern plains: a compact cabin in charred timber, sheltered from
          the wind, opens its deep frames to the endless landscape.
        </p>
        <p>
          Sliding panels and a hidden entry hold a calm dialogue between a bold form and a harsh
          climate.
        </p>
      </div>
    </section>
  );
}
