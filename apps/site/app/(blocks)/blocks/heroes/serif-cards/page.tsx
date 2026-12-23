import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Lightbulb,
  ListChecks,
  Play,
  Plus,
  Sparkle,
  Target,
} from "lucide-react";
import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import s from "./hero.module.css";

const display = Playfair_Display({
  subsets: ["latin"],
  weight: ["500"],
  style: ["normal", "italic"],
  variable: "--font-serif-cards-display",
});
const body = Inter({ subsets: ["latin"], variable: "--font-serif-cards-body" });

export const metadata: Metadata = { title: "Serif cards hero · drapeui" };

const u = (id: string, w = 2000) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80`;

// Landscape photos from Unsplash: mountain photo-1464822759023-fed622ff2c3b, moon photo-1446941611757-91d2c3bd3d45.
// The portrait and the avatars are AI-generated (public/heroes/serif-cards/).
const avatars = [1, 2, 3, 4].map((n) => `/heroes/serif-cards/avatar-${n}.jpg`);

const nav = ["Features", "How it works", "Integrations", "Pricing"];

function Logo() {
  return (
    <a href="#top" className={s.logo} aria-label="Stillnote home">
      Stillnote<sup>°</sup>
    </a>
  );
}

function Avatars({ count }: { count: number }) {
  return (
    <div className={s.avatars}>
      {avatars.slice(0, count).map((src) => (
        <img key={src} src={src} alt="" className={s.avatar} />
      ))}
      <span className={s.avatarPlus} aria-hidden="true">
        <Plus size={14} strokeWidth={1.75} />
      </span>
    </div>
  );
}

const badgeText = "STAY CLEAR · STAY FOCUSED · EVERY DAY · ";

export default function SerifCardsHero() {
  return (
    <main className={`${display.variable} ${body.variable} ${s.root}`} id="top">
      <header className={s.nav}>
        <Logo />
        <nav aria-label="Main" className={s.navPill}>
          {nav.map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/\s+/g, "-")}`}
              className={s.navLink}
            >
              {item}
            </a>
          ))}
        </nav>
        <a href="#get" className={s.navCta}>
          Get the app <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
        </a>
      </header>

      <section className={s.copy}>
        <h1 className={s.title}>
          <span className={s.line1}>A quieter mind</span>
          <em className={s.line2}>for a sharper you.</em>
        </h1>
        <p className={s.lede}>
          Stillnote helps you catch ideas, sort your thoughts, and stay on task — all in one calm,
          focused space.
        </p>
        <div className={s.ctas}>
          <a href="#start" className={s.primary}>
            Start for free <ArrowRight size={17} strokeWidth={2} aria-hidden="true" />
          </a>
          <a href="#video" className={s.secondary}>
            <span className={s.playDot} aria-hidden="true">
              <Play size={10} fill="currentColor" strokeWidth={0} />
            </span>
            Watch video
          </a>
        </div>
      </section>

      {/* faint orbit arcs linking the note cards to the head */}
      <svg className={s.arcs} viewBox="0 0 1440 960" preserveAspectRatio="none" aria-hidden="true">
        <path d="M262 500 C 262 610, 360 650, 520 670" />
        <path d="M1262 590 C 1250 650, 1180 700, 1100 715" />
      </svg>

      <aside className={`${s.note} ${s.noteLeft}`}>
        <span className={s.noteIcon} aria-hidden="true">
          <AudioLines size={18} strokeWidth={1.75} />
        </span>
        <p className={s.noteTitle}>Turn thoughts into momentum.</p>
        <p className={s.noteSub}>Capture, sort and move ahead.</p>
      </aside>

      <aside className={`${s.note} ${s.noteRight}`}>
        <Avatars count={3} />
        <p className={s.noteTitle}>Notes, anytime, anywhere.</p>
        <p className={s.noteSub}>Synced across every device.</p>
      </aside>

      <div className={s.badge} aria-hidden="true">
        <svg viewBox="0 0 100 100" className={s.badgeRing} aria-hidden="true">
          <defs>
            <path id="serif-cards-ring" d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" />
          </defs>
          <text>
            <textPath href="#serif-cards-ring" textLength="236">
              {badgeText}
            </textPath>
          </text>
        </svg>
        <Sparkle className={s.badgeStar} size={30} fill="currentColor" strokeWidth={0} />
      </div>

      <img
        className={s.portrait}
        src="/heroes/serif-cards/portrait.jpg"
        alt="Black-and-white portrait of a young woman with curly hair, head tilted back, eyes closed"
      />

      <div className={s.stage}>
        <div className={s.orbit} aria-hidden="true">
          <div className={`${s.glass} ${s.blankA}`} />
          <div className={`${s.glass} ${s.blankB}`} />
          <div className={`${s.glass} ${s.blankC}`} />
          <div className={`${s.glass} ${s.photoCard} ${s.mountain}`}>
            <img src={u("1464822759023-fed622ff2c3b", 600)} alt="" />
          </div>
          <div className={`${s.glass} ${s.photoCard} ${s.moon}`}>
            <img src={u("1446941611757-91d2c3bd3d45", 600)} alt="" />
          </div>
          <div className={`${s.glass} ${s.chip} ${s.focus}`}>
            <span className={`${s.chipIcon} ${s.tint1}`}>
              <Target size={14} strokeWidth={2} />
            </span>
            <span>
              <b>Focus</b>
              <small>Deep work, real results.</small>
            </span>
          </div>
          <div className={`${s.glass} ${s.chip} ${s.ideas}`}>
            <span className={`${s.chipIcon} ${s.tint2}`}>
              <Lightbulb size={14} strokeWidth={2} />
            </span>
            <span>
              <b>Ideas</b>
              <small>Catch everything.</small>
            </span>
          </div>
          <div className={`${s.glass} ${s.chip} ${s.plan}`}>
            <span className={`${s.chipIcon} ${s.tint3}`}>
              <ListChecks size={14} strokeWidth={2} />
            </span>
            <span>
              <b>Plan</b>
              <small>Notes into next steps.</small>
            </span>
          </div>
        </div>
      </div>

      <div className={s.trust}>
        <span className={s.rule} />
        <p>
          Loved by 40,000+
          <br />
          thinkers worldwide.
        </p>
        <Avatars count={4} />
      </div>

      <div className={s.motto}>
        <Sparkle
          className={s.mottoStar}
          size={22}
          fill="currentColor"
          strokeWidth={0}
          aria-hidden="true"
        />
        <span className={s.rule} />
        <p>
          Less noise.
          <br />
          More focus.
        </p>
      </div>
    </main>
  );
}
