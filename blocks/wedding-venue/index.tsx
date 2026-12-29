import { Commissioner, Marcellus } from "next/font/google";
import type { CSSProperties } from "react";
import { Day } from "./day";
import { Hero } from "./hero";
import { Rain } from "./rain";
import { Saturdays } from "./saturdays";
import { Sleep } from "./sleep";
import { Visit } from "./visit";
import { WeddingProvider } from "./wedding";
import s from "./wedding-venue.module.css";

const display = Marcellus({ subsets: ["latin"], weight: "400" });
const body = Commissioner({ subsets: ["latin"], weight: ["400", "600"] });

const theme = {
  "--sec-bg": "#c3cfb7",
  "--sec-fg": "#3a1731",
  "--sec-muted": "#5a3a51",
  "--sec-accent": "#f5ab74",
  "--sec-accent-fg": "#3a1731",
  "--sec-paper": "#f8f8f2",
  "--sec-line": "#3a173133",
  "--sec-leaf": "#8fa381",
  "--sec-dusk": "#8a4663",
  "--sec-late": "#5f2a4c",
  "--sec-night": "#260d20",
  "--sec-wet": "#a3b1a4",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const BRING = [
  ["Your own wine", "Yes. £9 for each bottle we open and pour."],
  ["Your own cook", "Yes, with food hygiene papers. The kitchen is £900 and our £64 a head goes."],
  ["The cake", "Yes. There is a cool room and a proper knife."],
  ["Flowers and ribbon", "Yes. Hang them from the hooks, no nails in the oak."],
  ["Candles", "Yes, in glass. The beams are three hundred years old."],
  ["Dogs", "Yes, on a lead. There are sheep over the wall."],
  ["Fireworks", "No, because of the same sheep."],
  ["Confetti", "Dried petals only, and outdoors."],
];

export default function WeddingVenuePage() {
  return (
    <WeddingProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Dunnock Barn
          </a>
          <nav aria-label="Page">
            <a href="#day">The day</a>
            <a href="#rooms">Rooms</a>
            <a href="#visit">Visit</a>
            <a className={s.book} href="#saturdays">
              Free Saturdays
            </a>
          </nav>
        </header>

        <main>
          <Hero />
          <Saturdays />
          <Day />
          <Rain />
          <Sleep />

          <section className={s.bring} aria-labelledby="wv-bring">
            <h2 id="wv-bring">Bring it yourselves</h2>
            <dl>
              {BRING.map(([what, answer]) => (
                <div key={what}>
                  <dt>{what}</dt>
                  <dd>{answer}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className={s.visit} id="visit" aria-labelledby="wv-visit">
            <div>
              <h2 id="wv-visit">Stand in it first</h2>
              <p>
                Solveig shows you round, tables out, lights on. Bring whoever has the strongest
                opinions.
              </p>
              <address>
                Dunnock Barn, Hobb Lane
                <br />
                Farrowdine
                <br />
                <a href="tel:+441632960571">01632 960571</a>
                <br />
                <a href="mailto:solveig@dunnockbarn.example">solveig@dunnockbarn.example</a>
              </address>
            </div>
            <Visit />
          </section>
        </main>

        <footer className={s.footer}>
          <p>Prices include VAT. A quarter of the hall price books the day.</p>
          <a href="#top">Back to the plan</a>
        </footer>
      </div>
    </WeddingProvider>
  );
}
