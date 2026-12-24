import { ArrowRight } from "lucide-react";
import { Outfit } from "next/font/google";
import { Machines } from "./machines";
import s from "./shape-words.module.css";

const sans = Outfit({ subsets: ["latin"], variable: "--font-shape" });

export default function ShapeWordsHero() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <header className={s.top}>
        <a href="#top" className={s.brand}>
          Ottoline
        </a>
        <nav aria-label="Main">
          <a href="#gallery">Gallery</a>
          <a href="#sign-in">Sign in</a>
        </nav>
      </header>
      <div className={s.stage}>
        <h1 className={s.srOnly}>Make drawings that misbehave</h1>
        <Machines />
        <div className={s.aside}>
          <p>A drawing app where every shape has a job. Poke one.</p>
          <a href="#start">
            Start drawing
            <ArrowRight aria-hidden="true" />
          </a>
        </div>
      </div>
    </main>
  );
}
