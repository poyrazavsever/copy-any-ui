import { ArrowRight } from "lucide-react";
import { Archivo } from "next/font/google";
import { Bench } from "./bench";
import s from "./wood-plane.module.css";

// Archivo is variable on width too, so the headline can go wide and the text stay normal.
const face = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-wood-plane" });

const links = [
  { name: "Planes", href: "#planes" },
  { name: "Sharpening", href: "#sharpening" },
  { name: "Workshop", href: "#workshop" },
];

export default function WoodPlaneHero() {
  return (
    <section className={`${s.root} ${face.variable}`}>
      <Bench>
        <header className={s.nav}>
          <a href="#top" className={s.brand}>
            Pell &amp; Tarn
          </a>
          <nav aria-label="Main" className={s.links}>
            {links.map((l) => (
              <a key={l.name} href={l.href}>
                {l.name}
              </a>
            ))}
          </nav>
        </header>
        <div className={s.copy}>
          <h1 className={s.headline} data-words>
            Take a <br />
            little off.
          </h1>
          <p className={s.lead} data-words>
            The No. 3 smoothing plane, in cast brass and oiled pear wood. Go on, push it.
          </p>
          <a href="#order" className={s.cta} data-words>
            Order for €340
            <ArrowRight aria-hidden="true" />
          </a>
        </div>
      </Bench>
    </section>
  );
}
