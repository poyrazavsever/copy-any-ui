import { ArrowRight } from "lucide-react";
import { Bellefair, Hanken_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./architect.module.css";
import { Commission } from "./commission";
import { Daylight } from "./daylight";
import { Nav } from "./nav";
import { Works } from "./works";

const display = Bellefair({ subsets: ["latin"], weight: "400" });
const body = Hanken_Grotesk({ subsets: ["latin"], weight: ["400", "500"] });

export const metadata = blockMetadata("pages", "architect");

const theme = {
  "--page-bg": "#f1eee8",
  "--page-fg": "#211d1a",
  "--page-muted": "#6a625a",
  "--page-accent": "#7d3420",
  "--page-accent-fg": "#fbf5ec",
  "--page-line": "#d3ccc2",
  "--page-clay": "#d0c5b8",
  "--page-pencil": "#3b332d",
  "--page-dark": "#211f1d",
  "--page-dark-fg": "#f1eae0",
  "--page-dark-muted": "#b0a799",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const footer = [
  ["Studio", ["Via dei Lanari 11", "06049 Spoleto", "By appointment, Monday to Thursday"]],
  ["Stone store", ["Via Flaminia 210", "Open Friday, 9.00 to 13.00", "Bring boots"]],
] as const;

export default function ArchitectPage() {
  return (
    <div className={s.root} style={theme}>
      <header className={s.header}>
        <a className={s.logo} href="#top">
          Orsa Hale
        </a>
        <Nav />
      </header>

      <main id="top">
        <section className={s.hero}>
          {/* Photo: Unsplash 1592236121023-66ce1a30fe80, graded */}
          {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
          <img
            src="/pages/architect/hero.webp"
            alt="Bars of low sun across a travertine wall and a long stone bench"
            width={2000}
            height={1150}
            fetchPriority="high"
          />
          <div>
            <h1>
              Stone keeps
              <br />
              the hours
            </h1>
            <p>Houses, chapels and guest rooms in stone, planned around where the sun lands.</p>
          </div>
          <a className={s.button} href="#works">
            See the works
            <ArrowRight aria-hidden />
          </a>
        </section>

        <Works />
        <Daylight />
        <Commission />
      </main>

      <footer className={s.footer}>
        <div>
          <p className={s.logo}>Orsa Hale</p>
          <p>Two architects, one stonemason and a drying shed full of samples.</p>
        </div>
        {footer.map(([title, lines]) => (
          <div key={title}>
            <h2>{title}</h2>
            {lines.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </div>
        ))}
        <div>
          <h2>Write</h2>
          <p>
            <a href="mailto:studio@orsahale.example">studio@orsahale.example</a>
          </p>
          <p>
            <a href="tel:+390743000118">+39 0743 000 118</a>
          </p>
          <p>
            <a href="#top">Back to the top</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
