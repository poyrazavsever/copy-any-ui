import { ArrowRight } from "lucide-react";
import {
  Archivo,
  Comfortaa,
  DM_Serif_Display,
  Inter,
  Josefin_Sans,
  Lora,
  Pacifico,
  Righteous,
  Space_Grotesk,
  Syne,
} from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Keycap } from "./keycap";
import s from "./keycap.module.css";

export const metadata = blockMetadata("heroes", "keycap");

// Display: Archivo is variable on weight and width, so it can go black and a touch condensed.
const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-keycap-display" });
const body = Inter({ subsets: ["latin"], variable: "--font-keycap-body" });

// Customer wordmarks, each in its own face so the row reads like real logos.
const fPacifico = Pacifico({ subsets: ["latin"], weight: "400" });
const fSerif = DM_Serif_Display({ subsets: ["latin"], weight: "400" });
const fGrotesk = Space_Grotesk({ subsets: ["latin"], weight: "600" });
const fJosefin = Josefin_Sans({ subsets: ["latin"], weight: "600" });
const fRighteous = Righteous({ subsets: ["latin"], weight: "400" });
const fLora = Lora({ subsets: ["latin"], weight: "500", style: "italic" });
const fComfortaa = Comfortaa({ subsets: ["latin"], weight: "700" });
const fSyne = Syne({ subsets: ["latin"], weight: "700" });

const links = ["Signals", "Prospect", "Pricing", "Customers", "Blog"];

function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="2" y="5" width="13" height="14" rx="4" fill="currentColor" />
      <rect x="10" y="9" width="12" height="10" rx="3.5" fill="currentColor" opacity="0.55" />
    </svg>
  );
}

const row1 = [
  { name: "northwind", cls: `${fGrotesk.className} ${s.lNorthwind}`, dot: true },
  { name: "Bramble", cls: `${fPacifico.className} ${s.lBramble}` },
  { name: "HALCYON", cls: `${fJosefin.className} ${s.lHalcyon}`, box: true },
  { name: "ledgerly", cls: `${fSyne.className} ${s.lLedgerly}`, slash: true },
  { name: "fernway", cls: `${fComfortaa.className} ${s.lFernway}` },
];
const row2 = [
  { name: "Pinecrest", cls: `${fLora.className} ${s.lPinecrest}` },
  { name: "Orbitly", cls: `${fRighteous.className} ${s.lOrbitly}`, ring: true },
  { name: "Quarto", cls: `${fSerif.className} ${s.lQuarto}` },
  { name: "mosaic", cls: `${fComfortaa.className} ${s.lMosaic}`, grid: true },
];

type Logo = (typeof row1)[number] & { ring?: boolean; grid?: boolean };

function Wordmark({ l }: { l: Logo }) {
  return (
    <li className={`${s.logo} ${l.cls}`}>
      {l.dot && (
        <svg viewBox="0 0 16 16" className={s.logoGlyph} aria-hidden="true">
          <circle cx="5" cy="5" r="3" fill="currentColor" />
          <circle cx="11" cy="5" r="3" fill="currentColor" />
          <circle cx="8" cy="11" r="3" fill="currentColor" />
        </svg>
      )}
      {l.box && (
        <svg viewBox="0 0 16 16" className={s.logoGlyph} aria-hidden="true">
          <rect x="1" y="1" width="14" height="14" rx="2" fill="currentColor" />
          <path d="M5 4v8M8 4v8M11 4v8" stroke="var(--hero-bg)" strokeWidth="1.4" />
        </svg>
      )}
      {l.slash && <span aria-hidden="true">{"//"}</span>}
      {l.ring && (
        <svg viewBox="0 0 16 16" className={s.logoGlyph} aria-hidden="true">
          <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="13" cy="3.5" r="2" fill="currentColor" />
        </svg>
      )}
      {l.grid && (
        <svg viewBox="0 0 16 16" className={s.logoGlyph} aria-hidden="true">
          <rect x="1" y="1" width="6" height="6" rx="1.5" fill="currentColor" />
          <rect x="9" y="1" width="6" height="6" rx="3" fill="currentColor" />
          <rect x="1" y="9" width="6" height="6" rx="3" fill="currentColor" />
          <rect x="9" y="9" width="6" height="6" rx="1.5" fill="currentColor" />
        </svg>
      )}
      <span>{l.name}</span>
    </li>
  );
}

export default function KeycapHero() {
  return (
    <section className={`${s.root} ${display.variable} ${body.variable}`}>
      <header className={s.nav}>
        <a href="#top" className={s.brand}>
          <Mark className={s.brandMark} />
          Keyra
        </a>
        <nav aria-label="Main" className={s.links}>
          {links.map((l) => (
            <a key={l} href={`#${l.toLowerCase()}`}>
              {l}
            </a>
          ))}
        </nav>
        <div className={s.actions}>
          <a href="#login" className={s.login}>
            Login
          </a>
          <a href="#start" className={s.cta}>
            Start for free
            <ArrowRight className={s.ctaArrow} aria-hidden="true" />
          </a>
        </div>
      </header>

      <div className={s.stage}>
        <h1 className={s.headline}>
          <span className={s.line} style={{ animationDelay: "120ms" }}>
            Everything is
          </span>
          <span className={s.line} style={{ animationDelay: "240ms" }}>
            under
          </span>
          <span className={s.srOnly}> control</span>
        </h1>
        <Keycap mark={<Mark className={s.keyMark} />} />
      </div>

      <div className={s.foot}>
        <p className={s.caption}>
          Backing the fastest-moving B2B revenue teams.
          <br />
          From first-hire startups to global enterprises.
        </p>
        <ul className={s.logos} aria-label="Customers">
          {row1.map((l) => (
            <Wordmark key={l.name} l={l} />
          ))}
        </ul>
        <ul className={`${s.logos} ${s.logos2}`} aria-label="More customers">
          {row2.map((l) => (
            <Wordmark key={l.name} l={l as Logo} />
          ))}
        </ul>
      </div>
    </section>
  );
}
