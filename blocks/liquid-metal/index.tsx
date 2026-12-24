import { ArrowRight } from "lucide-react";
import { Archivo } from "next/font/google";
import s from "./liquid-metal.module.css";
import { Metal } from "./metal";

const sans = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-metal" });

const range = [
  {
    id: "taps",
    name: "Taps",
    alt: "A polished basin tap with a curved spout on a grey background",
  },
  { id: "levers", name: "Levers", alt: "A polished door lever on a round plate" },
  { id: "knobs", name: "Knobs", alt: "Three polished cupboard knobs in different sizes" },
];

export default function LiquidMetalHero() {
  return (
    <section className={`${s.root} ${sans.variable}`} id="top">
      <header className={s.nav}>
        <a href="#top" className={s.brand}>
          <svg viewBox="0 0 28 28" aria-hidden="true">
            <path d="M4 24V13a9 9 0 0 1 18 0v3" />
          </svg>
          Orrel
        </a>
        <nav aria-label="Main" className={s.links}>
          {range.map((r) => (
            <a key={r.id} href={`#${r.id}`}>
              {r.name}
            </a>
          ))}
        </nav>
        <a href="#showroom" className={s.visit}>
          Visit the foundry
        </a>
      </header>

      <div className={s.stage}>
        <h1 className={s.word}>Handle</h1>
        <Metal />
        <div className={s.copy}>
          <p>Taps and handles, poured in one piece and polished until the room shows up in them.</p>
          <a href="#range" className={s.cta}>
            See the range
            <ArrowRight aria-hidden="true" />
          </a>
        </div>
      </div>

      <ul className={s.range} id="range">
        {range.map((r) => (
          <li key={r.id} id={r.id}>
            <a href={`#${r.id}`}>
              <span>{r.name}</span>
              {/* biome-ignore lint/performance/noImgElement: static block */}
              <img
                src={`/blocks/liquid-metal/${r.id}.webp`}
                width={1200}
                height={480}
                alt={r.alt}
              />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
