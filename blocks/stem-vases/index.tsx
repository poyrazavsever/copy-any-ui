import { Jost } from "next/font/google";
import s from "./stem-vases.module.css";
import { Stems } from "./stems";

const sans = Jost({ subsets: ["latin"], variable: "--font-stem-vases" });

export default function StemVasesPage() {
  return (
    <section className={`${s.root} ${sans.variable}`}>
      <Stems>
        <header className={s.nav}>
          <a href="#top" className={s.brand}>
            Stilk
          </a>
          <nav aria-label="Main" className={s.links}>
            <a href="#tubes">Tubes</a>
            <a href="#workshop">Workshop</a>
            <a href="#visit">Visit</a>
          </nav>
        </header>
        <h1 className={s.title}>
          Five stems,
          <br />
          seven tubes
        </h1>
        <div className={s.foot}>
          <p>Polished steel, cut by hand. Lift a stem out and stand it somewhere else.</p>
          <a href="#order" className={s.order}>
            Order the set, €240
          </a>
        </div>
      </Stems>
    </section>
  );
}
