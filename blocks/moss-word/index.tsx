import { Figtree, Unbounded } from "next/font/google";
import { MossRoof } from "./moss";
import s from "./moss-word.module.css";

const display = Unbounded({ subsets: ["latin"], weight: "900", variable: "--font-moss-display" });
const body = Figtree({ subsets: ["latin"], variable: "--font-moss-body" });

export default function MossWordHero() {
  return (
    <section className={`${s.root} ${display.variable} ${body.variable}`}>
      <MossRoof word={["RO", "OF"]}>
        <header className={s.bar}>
          <a href="#top" className={s.brand}>
            Overhead Gardens
          </a>
          <a href="#visit" className={s.visit}>
            Book a roof visit
          </a>
        </header>
        <h1 className={s.title}>
          Put the garden where the sun is<span className={s.srOnly}>: on the roof</span>
        </h1>
      </MossRoof>
    </section>
  );
}
