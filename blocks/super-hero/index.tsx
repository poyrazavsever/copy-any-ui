import { Gabarito } from "next/font/google";
import s from "./super-hero.module.css";
import { Words } from "./words";

const sans = Gabarito({ subsets: ["latin"], variable: "--font-super" });

export default function SuperHero() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Words>
        <header className={s.top}>
          <a href="#top" className={s.brand}>
            Halves
          </a>
          <nav aria-label="Main">
            <a href="#work">Work</a>
            <a href="#prices">Prices</a>
            <a href="#people">People</a>
          </nav>
        </header>
      </Words>
    </main>
  );
}
