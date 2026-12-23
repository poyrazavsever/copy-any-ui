import {
  ArrowDown,
  ArrowUpRight,
  AudioLines,
  PenLine,
  Rocket,
  Sparkle,
  Star,
  Waves,
} from "lucide-react";
import { Instrument_Serif, Inter_Tight, Pinyon_Script } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./orbit.module.css";

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});
const body = Inter_Tight({ subsets: ["latin"], weight: ["400", "500", "600"] });
const script = Pinyon_Script({ subsets: ["latin"], weight: "400" });

export const metadata = blockMetadata("heroes", "orbit-portrait");

const theme = {
  "--hero-bg": "#ebe8e3",
  "--hero-backdrop": "#dfdbd5",
  "--hero-fg": "#141414",
  "--hero-muted": "#8f8a83",
  "--hero-soft": "#a8a39c",
  "--hero-headline": "#a29d96",
  "--hero-headline-2": "#b6b0a8",
  "--hero-accent": "#e4553a",
  "--hero-accent-fg": "#ffffff",
  "--hero-ink": "#0f0f0f",
  "--hero-ink-fg": "#ffffff",
  "--hero-figure": "#1c1c1c",
  "--hero-surface": "rgba(248, 248, 248, 0.86)",
  "--hero-surface-line": "rgba(255, 255, 255, 0.9)",
  "--hero-card-mid": "rgba(104, 104, 104, 0.82)",
  "--hero-card-dark": "rgba(38, 38, 38, 0.92)",
  "--hero-card-dark-fg": "#f2f2f2",
  "--hero-line": "rgba(20, 20, 20, 0.2)",
  "--hero-shadow": "rgba(0, 0, 0, 0.1)",
  "--hero-script": "rgba(255, 255, 255, 0.7)",
  "--hero-button-soft": "#a9a39b",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
  "--font-script": script.style.fontFamily,
} as CSSProperties;

type Tone = "light" | "mid" | "dark" | "accent";
const services: {
  title: string;
  note: string;
  angle: number;
  tone: Tone;
  size: "sm" | "md" | "lg";
  Icon: typeof Star;
}[] = [
  {
    title: "Sonic identity",
    note: "Sound that signs off",
    angle: 210,
    tone: "mid",
    size: "sm",
    Icon: AudioLines,
  },
  {
    title: "Field notes",
    note: "Words that carry",
    angle: 328,
    tone: "light",
    size: "sm",
    Icon: PenLine,
  },
  {
    title: "Launch day",
    note: "Shipping the story",
    angle: 150,
    tone: "light",
    size: "md",
    Icon: Rocket,
  },
  {
    title: "Motion language",
    note: "Marks that breathe",
    angle: 29,
    tone: "dark",
    size: "md",
    Icon: Waves,
  },
  {
    title: "Brand systems",
    note: "Identity, voice, rules",
    angle: 93,
    tone: "accent",
    size: "lg",
    Icon: Sparkle,
  },
];

const nav = ["Studio", "Work", "Method", "Notes", "FAQ"];

function Mark() {
  return (
    <svg viewBox="0 0 28 16" className={s.mark} aria-hidden="true">
      <ellipse
        cx="14"
        cy="8"
        rx="12.5"
        ry="5.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        transform="rotate(-14 14 8)"
      />
      <circle cx="14" cy="8" r="3.6" fill="currentColor" />
    </svg>
  );
}

export default function OrbitPortraitHero() {
  return (
    <main className={`${s.root} ${body.className}`} style={theme}>
      <header className={s.nav}>
        <a href="#top" className={s.logo} aria-label="Lumo studio, home">
          <Mark />
          <span>
            Lumo<sup>°</sup>
          </span>
        </a>
        <nav aria-label="Primary" className={s.menu}>
          {nav.map((item, i) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              className={i === 0 ? s.menuActive : s.menuItem}
              aria-current={i === 0 ? "page" : undefined}
            >
              {item}
            </a>
          ))}
        </nav>
        <div className={s.navRight}>
          <p className={s.clock}>
            <span className={s.clockTime}>18:41</span>
            <span>Porto · Remote</span>
          </p>
          <a href="#contact" className={s.cta}>
            <span>Start a project</span>
            <span className={s.ctaDot}>
              <ArrowUpRight aria-hidden="true" />
            </span>
          </a>
        </div>
      </header>

      <div className={s.copy}>
        <h1 className={s.title}>
          <span className={s.line1}>Brands, kept</span>
          <span className={s.line2}>in motion.</span>
        </h1>
      </div>

      <div className={s.aside}>
        <p className={s.lede}>
          Lumo shapes brands, products and stories around one steady idea — then lets everything
          else move around it.
        </p>
        <div className={s.actions}>
          <a href="#contact" className={s.btnSoft}>
            <span>Start a project</span>
            <span className={s.btnSoftDot}>
              <ArrowUpRight aria-hidden="true" />
            </span>
          </a>
          <a href="#work" className={s.btnGhost}>
            See the work
          </a>
        </div>
      </div>

      <div className={s.stage}>
        <span className={s.script} aria-hidden="true">
          Lumo
        </span>
        <svg
          className={s.orbitBack}
          viewBox="0 0 200 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <ellipse cx="100" cy="50" rx="99.5" ry="49.5" vectorEffect="non-scaling-stroke" />
        </svg>
        {/* AI-generated portrait, no real person. */}
        <div className={s.figure}>
          {/* biome-ignore lint/performance/noImgElement: the block brief asks for a plain <img> from Unsplash */}
          <img
            className={s.portrait}
            src="/heroes/orbit-portrait/portrait.jpg"
            alt="Black-and-white portrait of a young man with closed eyes in a black turtleneck"
          />
          <div className={s.torso} />
        </div>
        <svg
          className={s.orbitFront}
          viewBox="0 0 200 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0.5 50 A99.5 49.5 0 0 0 199.5 50" vectorEffect="non-scaling-stroke" />
        </svg>
        <ul className={s.orbit} aria-label="Services">
          {services.map(({ title, note, angle, tone, size, Icon }, i) => (
            <li
              key={title}
              className={`${s.chip} ${s[tone]} ${s[size]}`}
              style={{ "--a": `${angle}deg`, "--i": i } as CSSProperties}
            >
              <span className={s.chipIcon}>
                <Icon aria-hidden="true" />
              </span>
              <span className={s.chipText}>
                <span className={s.chipTitle}>{title}</span>
                <span className={s.chipNote}>{note}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className={s.rating}>
        <span className={s.stars} role="img" aria-label="5 out of 5 stars">
          {[0, 1, 2, 3, 4].map((n) => (
            <Star key={n} aria-hidden="true" />
          ))}
        </span>
        Rated 4.9 by 180+ teams in 26 countries
      </p>

      <a href="#next" className={s.scroll}>
        <span>Scroll to orbit</span>
        <span className={s.scrollDot}>
          <ArrowDown aria-hidden="true" />
        </span>
      </a>
    </main>
  );
}
