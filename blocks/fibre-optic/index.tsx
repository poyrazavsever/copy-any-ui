import { Exo_2, JetBrains_Mono } from "next/font/google";
import s from "./fibre-optic.module.css";
import { Fibres } from "./fibres";

const display = Exo_2({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fibre-display",
});
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-fibre-mono" });

const links = ["network", "research", "coverage", "contact"];

export default function FibreOpticHero() {
  return (
    <main className={`${s.root} ${display.variable} ${mono.variable}`}>
      <Fibres />
      <header className={s.head}>
        <a href="#top" className={s.brand}>
          (tindra)
        </a>
        <nav aria-label="Main">
          {links.map((l) => (
            <a key={l} href={`#${l}`}>
              {l}
              <svg viewBox="0 0 10 10" aria-hidden="true">
                <path d="M1.500 8.500 8.500 1.500M3 1.500h5.500V7" />
              </svg>
            </a>
          ))}
        </nav>
      </header>
      <h1 className={s.title}>
        <span>Thought</span> <span>travels</span>{" "}
        <span className={s.last}>
          <em>as</em> light
        </span>
      </h1>
      <div className={s.side}>
        <p>
          We lay glass between cities, thin as hair, so a question and its answer cross in the same
          blink.
        </p>
        <a href="#network" className={s.button}>
          See the network
        </a>
      </div>
    </main>
  );
}
