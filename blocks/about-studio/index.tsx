import { Inter_Tight } from "next/font/google";
import s from "./about-studio.module.css";
import { Skyline } from "./skyline";
import { Work } from "./work";

const grotesk = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-about-studio",
});

export default function AboutStudioPage() {
  return (
    <div className={`${s.root} ${grotesk.variable}`}>
      <section className={s.first}>
        <header className={s.top}>
          <a href="#top" className={s.brand}>
            holmek
          </a>
          <nav aria-label="Main">
            <a href="#approach">Approach</a>
            <a href="#projects">Projects</a>
            <a href="#address">Address</a>
          </nav>
          <a href="mailto:studio@holmek.example" className={s.write}>
            Write to us
          </a>
        </header>
        <Skyline />
      </section>

      <section id="approach" className={s.approach} aria-labelledby="approach-title">
        <h2 id="approach-title">
          We draw by hand first, build models second and open the computer last.
        </h2>
        <div>
          <p>
            Every job starts with a week on site. We measure, talk to the neighbours and watch where
            the light falls before anyone draws a line.
          </p>
          <p>
            We are eleven people and take on four buildings a year. Whoever you meet on the first
            day still picks up the phone on the last.
          </p>
        </div>
      </section>

      <section id="projects" className={s.projects} aria-labelledby="projects-title">
        <h2 id="projects-title">Projects</h2>
        <Work />
      </section>

      <section id="address" className={s.address} aria-labelledby="address-title">
        <h2 id="address-title">
          4 Kiln Yard
          <br />
          London E8
        </h2>
        <address>
          <p>
            Through the green gate, then up the outside stair. The model room is open on Friday
            afternoons.
          </p>
          <p>
            <a href="mailto:studio@holmek.example">studio@holmek.example</a>
            <a href="tel:+442079460132">+44 20 7946 0132</a>
          </p>
        </address>
      </section>
    </div>
  );
}
