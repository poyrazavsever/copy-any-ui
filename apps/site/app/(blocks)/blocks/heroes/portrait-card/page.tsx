import { ArrowUpRight } from "lucide-react";
import { Instrument_Sans, Lora } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import s from "./portrait-card.module.css";

export const metadata = blockMetadata("heroes", "portrait-card");

const display = Lora({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-pc-display" });
const body = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-pc-body",
});

// Portrait: AI-generated (not a real person), served from public/heroes/portrait-card.
// Multiplied in CSS so the light studio wall drops out into the card.
const portrait = "/heroes/portrait-card/portrait.jpg";

const links = ["Home", "About", "Work", "Notes", "Contact"];

const stats = [
  { value: "140+", label: "Projects shipped" },
  { value: "9yr", label: "In practice" },
  { value: "60+", label: "Returning clients" },
];

function Mark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={s.mark}>
      <path d="M6 6h12a8 8 0 0 1 0 16h-4v4H6V6Zm8 8v4h4a2 2 0 0 0 0-4h-4Z" fill="currentColor" />
    </svg>
  );
}

/* Made-up client wordmarks, each with a tiny geometric mark. */
const clients: { name: string; mark: React.ReactNode }[] = [
  { name: "Halden", mark: <path d="M4 4h6v16H4zM14 4h6v16h-6zM4 10h16v4H4z" /> },
  {
    name: "Quillo",
    mark: (
      <path d="M12 3a9 9 0 1 0 6.4 15.4L21 21l-2.6-2.6A9 9 0 0 0 12 3Zm0 5a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z" />
    ),
  },
  {
    name: "Brightloop",
    mark: <path d="M3 12a9 9 0 0 1 18 0h-5a4 4 0 0 0-8 0H3Zm0 2h5v7H3zm13 0h5v7h-5z" />,
  },
  { name: "Monarq", mark: <path d="M3 20V5l9 8 9-8v15h-4v-7l-5 4.5L7 13v7H3Z" /> },
  { name: "Fernpath", mark: <path d="M12 2c5 4 7 9 0 20C5 11 7 6 12 2Z" /> },
  { name: "Opalwave", mark: <path d="M2 14c3-6 7-6 10 0s7 6 10 0v6H2v-6Z" /> },
  { name: "Ledgerly", mark: <path d="M4 3h5v13h11v5H4V3Z" /> },
];

export default function PortraitCardHero() {
  return (
    <section
      className={`${s.root} ${display.variable} ${body.variable}`}
      aria-label="Mara Venn, independent designer"
    >
      <header className={s.nav}>
        <a href="#top" className={s.brand} aria-label="Mara Venn home">
          <Mark />
          <span>Venn</span>
        </a>
        <nav aria-label="Main" className={s.links}>
          {links.map((l) => (
            <a key={l} href={`#${l.toLowerCase()}`}>
              {l}
            </a>
          ))}
        </nav>
        <a href="#contact" className={s.navCta}>
          Start a project
        </a>
      </header>

      <div className={s.stage}>
        <div className={s.card}>
          <div className={s.copy}>
            <h1 className={s.title}>
              <span className={s.line}>Quiet Work,</span>
              <span className={`${s.line} ${s.lineSoft}`}>Loud Results</span>
            </h1>
            <p className={s.lede}>
              I shape calm, considered brands, sites and product interfaces for founders who care
              about the details.
            </p>
            <div className={s.actions}>
              <a href="#work" className={s.primary}>
                See selected work
              </a>
              <a href="#contact" className={s.secondary}>
                Say hello
              </a>
            </div>
            <dl className={s.stats}>
              {stats.map((st) => (
                <div key={st.label} className={s.stat}>
                  <dt>{st.label}</dt>
                  <dd>{st.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* biome-ignore lint/performance/noImgElement: a plain image, so the block needs no image config */}
        <img
          src={portrait}
          alt="Black-and-white portrait of Mara Venn in a dark turtleneck"
          className={s.portrait}
        />

        <a href="#contact" className={s.glass}>
          <span className={s.glassText}>
            <span className={s.glassTitle}>Available for projects</span>
            <span className={s.glassBody}>
              Tell me a little about it and I’ll reply with a clear plan.
            </span>
          </span>
          <span className={s.glassIcon} aria-hidden="true">
            <ArrowUpRight size={20} strokeWidth={1.75} />
          </span>
        </a>
      </div>

      <ul className={s.clients} aria-label="Selected clients">
        {clients.map((c) => (
          <li key={c.name} className={s.client}>
            <svg viewBox="0 0 24 24" aria-hidden="true" className={s.clientMark}>
              <g fill="currentColor">{c.mark}</g>
            </svg>
            {c.name}
          </li>
        ))}
      </ul>
    </section>
  );
}
