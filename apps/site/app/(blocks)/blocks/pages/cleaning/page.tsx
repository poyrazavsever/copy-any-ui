import { Figtree } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./cleaning.module.css";
import { Nav } from "./nav";
import { Planner } from "./planner";
import { type Job, Rub } from "./rub";
import { Wipe } from "./wipe";

const face = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata = blockMetadata("pages", "cleaning");

const theme = {
  "--page-bg": "#ffffff",
  "--page-fg": "#0f1d3a",
  "--page-muted": "#4b5870",
  "--page-accent": "#33c0c0",
  "--page-accent-fg": "#0f1d3a",
  "--page-deep": "#0b7479",
  "--page-mint": "#c6eceb",
  "--page-mist": "#edf8f9",
  "--page-line": "#c9dfe2",
  "--page-navy": "#11224a",
  "--page-navy-fg": "#d5f4f3",
  "--page-glass": "rgba(255, 255, 255, 0.9)",
  "--page-shadow": "rgba(17, 60, 84, 0.13)",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

// Photos: Unsplash.
// room: photo-1631510390389-c1e4fb20ff31
// hob: photo-1728976224749-f50c07a48603
// chrome: photo-1761353855019-05f2f3ed9c43
// glass: photo-1630699144565-a42d8db6da02
// cloth: photo-1643313025610-38b568df7d7e
// The dirt in the "before" pictures and on the hero is ours, painted by a script.
const JOBS: Job[] = [
  {
    name: "Hob and burners",
    text: "The grates soak in the sink while we do the rest of the kitchen. Grease lifts off by itself if you give it forty minutes.",
    src: "hob",
    alt: "A clean cream gas hob with black iron grates",
    from: 46,
  },
  {
    name: "Taps and chrome",
    text: "A cloth soaked in white vinegar, wrapped round the tap for ten minutes. No scouring, so the shine stays on.",
    src: "chrome",
    alt: "A polished chrome shower mixer",
    from: 60,
  },
  {
    name: "Shower glass",
    text: "Soap film comes off with a blade, top to bottom, then one dry cloth for the corners.",
    src: "glass",
    alt: "A clear glass shower door in a tiled bathroom",
    from: 34,
  },
];

export default function CleaningPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <Nav />
      <main>
        <section className={s.hero} aria-labelledby="hero-title">
          <div className={s.room}>
            {/* biome-ignore lint/performance/noImgElement: a block is one file with plain images */}
            <img
              src="/pages/cleaning/room.webp"
              alt="A bright living room with a grey sofa, a white armchair and a tall window"
              width={2000}
              height={920}
              fetchPriority="high"
            />
            <Wipe dust="/pages/cleaning/dust.webp" cloth="/pages/cleaning/cloth.webp" />
          </div>
          <div className={s.panel}>
            <h1 id="hero-title">Come home to a clean house</h1>
            <p>
              Two people, two buckets: one for soap, one for rinsing. A regular clean in Tacoma
              takes a morning and starts at $98.
            </p>
            <div>
              <a href="#price" data-main>
                Get your price
              </a>
              <a href="#difference">See the difference</a>
            </div>
          </div>
        </section>
        <Planner />
        <section className={s.difference} id="difference" aria-labelledby="difference-title">
          <h2 id="difference-title">Go on, scrub it</h2>
          <p className={s.lead}>
            Slide to clean. This is what an ordinary Tuesday looks like for us.
          </p>
          <ul>
            {JOBS.map((job) => (
              <Rub key={job.src} {...job} />
            ))}
          </ul>
        </section>
      </main>
      <footer className={s.footer} id="contact">
        <p className={s.keys}>
          Your keys live in a locked box, with a number on the tag and never your address.
        </p>
        <div>
          <address>
            <a href="tel:+12535550186">(253) 555-0186</a>
            <a href="mailto:hello@twobuckets.example">hello@twobuckets.example</a>
            <span>Mon to Sat, 8 am to 6 pm</span>
          </address>
          <nav aria-label="Footer">
            <a href="#cleans">Cleans</a>
            <a href="#price">Prices</a>
            <a href="#top">Back to top</a>
          </nav>
        </div>
        <small>© 2026 Two Buckets, Tacoma. Licensed, bonded and insured.</small>
      </footer>
    </div>
  );
}
