import { ArrowRight } from "lucide-react";
import { Manrope } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { Classes } from "./classes";
import { FirstForm } from "./first-form";
import s from "./gym.module.css";
import { Journal } from "./journal";
import { Loader } from "./loader";
import { Marquee } from "./marquee";
import { Mark, Nav } from "./nav";
import { PlanProvider } from "./plan";

// Photos: Unsplash (Unsplash licence), turned black and white:
// bar 1681474188070-09dae89b0b0a, rack 1784798228092-659924b1a15b, plates 1580794888179-8e1cc4470978,
// kettlebell 1653647358769-c0465db60293, ring 1573858129038-6f98c3cb2ac7,
// dumbbells 1544033527-b192daee1f5b, kettlebells 1632077804406-188472f1a810,
// morning 1754839004013-0276d56bc0e7, chain 1628496864224-58a605abf208

const face = Manrope({ subsets: ["latin"], weight: ["400", "500"] });

export const metadata = blockMetadata("pages", "gym");

const theme = {
  "--page-bg": "#d2d4d3",
  "--page-fg": "#141516",
  "--page-muted": "#4b4e50",
  "--page-accent": "#fbfbfa",
  "--page-accent-fg": "#141516",
  "--dark": "#1b1c1d",
  "--dark-deep": "#0e0f10",
  "--dark-fg": "#f4f5f4",
  "--dark-muted": "#a3a7a8",
  "--dark-line": "#36393a",
  "--glass": "rgba(120, 124, 126, 0.42)",
  "--steel": "#a9adaf",
  "--steel-light": "#f3f5f5",
  "--steel-dark": "#5b5f62",
  "--rubber": "#1d1f20",
  "--rubber-light": "#4c5052",
  "--rubber-edge": "#0b0c0d",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function GymPage() {
  return (
    <PlanProvider>
      <div className={s.root} style={theme} id="top">
        <Nav />
        <main>
          <section className={s.hero}>
            <h1>Start with the bar</h1>
            <div className={s.heroRow}>
              <a className={s.btnLight} href="#load">
                Load your month
                <ArrowRight size={16} aria-hidden />
              </a>
              <p>A small barbell gym in Leith. No mirrors, no music requests, six to a coach.</p>
            </div>
            <div className={s.heroPhoto}>
              {/* biome-ignore lint/performance/noImgElement: full-bleed local webp, preloaded by position */}
              <img
                src="/pages/gym/bar.webp"
                alt="A steel bar lying on a speckled rubber floor in window light"
                width={2200}
                height={917}
                fetchPriority="high"
              />
              <dl className={s.glass}>
                <div>
                  <dt>First session</dt>
                  <dd>Free</dd>
                </div>
                <div>
                  <dt>Empty bar</dt>
                  <dd>20 kg</dd>
                </div>
              </dl>
            </div>
          </section>

          <section className={s.classes} id="classes" aria-labelledby="gym-classes">
            <h2 id="gym-classes">
              Four ways in, <br />
              one set of plates
            </h2>
            <Classes />
          </section>

          <Marquee />

          <section className={s.load} id="load" aria-labelledby="gym-load">
            <h2 id="gym-load">Load your month</h2>
            <Loader />
          </section>

          <section className={s.visit} id="visit" aria-labelledby="gym-visit">
            {/* biome-ignore lint/performance/noImgElement: full-bleed local webp */}
            <img
              src="/pages/gym/rack.webp"
              alt="Two squat racks and a loaded bar in an empty training hall"
              width={2000}
              height={1000}
              loading="lazy"
            />
            <div className={s.visitCard}>
              <h2 id="gym-visit">12 Salamander Yard, Leith</h2>
              <p>
                Weekdays 06:00 to 22:00 <br />
                Weekends 08:00 to 18:00
              </p>
            </div>
          </section>

          <section className={s.journal} id="journal" aria-labelledby="gym-journal">
            <h2 id="gym-journal">
              Notes from <br />
              the chalk bucket
            </h2>
            <Journal />
          </section>
        </main>

        <footer className={s.footer}>
          <section className={s.first} id="first" aria-labelledby="gym-first">
            <h2 id="gym-first">Your first session is on us</h2>
            <FirstForm />
          </section>
          <div className={s.footCols}>
            <div>
              <h3>Train</h3>
              <a href="#classes">Classes</a>
              <a href="#load">Prices</a>
              <a href="#journal">Journal</a>
            </div>
            <div>
              <h3>Contact</h3>
              <a href="tel:+441315550148">0131 555 0148</a>
              <a href="mailto:desk@tare.example">desk@tare.example</a>
              <a href="#visit">12 Salamander Yard</a>
            </div>
          </div>
          <div className={s.footEnd}>
            <Mark />
            <p>Put your plates back.</p>
          </div>
        </footer>
      </div>
    </PlanProvider>
  );
}
