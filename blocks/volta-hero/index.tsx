import { Figtree, Unbounded } from "next/font/google";
import s from "./volta-hero.module.css";
import { Word } from "./word";

const wide = Unbounded({ subsets: ["latin"], variable: "--font-volta-display" });
const sans = Figtree({ subsets: ["latin"], variable: "--font-volta-body" });

export default function VoltaHero() {
  return (
    <main className={`${s.root} ${wide.variable} ${sans.variable}`}>
      <Word>
        <header className={s.top}>
          <a href="#top" className={s.brand}>
            Plump
          </a>
          <nav aria-label="Main">
            <a href="#work">Work</a>
            <a href="#studio">Studio</a>
            <a href="#journal">Journal</a>
          </nav>
          <a href="#talk" className={s.talk}>
            Let’s talk
          </a>
        </header>
        <div className={s.words}>
          <h1>We give quiet brands a good shove.</h1>
          <p>
            Plump is a small studio for names, logos and everything about them that moves. Pick up a
            letter and throw it. It can take it.
          </p>
          <div className={s.actions}>
            <a href="#start" className={s.start}>
              Start a project
            </a>
            <button type="button" className={s.shove} data-shove>
              Knock it over
            </button>
          </div>
        </div>
      </Word>
    </main>
  );
}
