import { Montserrat } from "next/font/google";
import s from "./contact-map.module.css";
import { FlatMap } from "./flat";
import { Hours } from "./hours";
import { Letter } from "./letter";
import { ways } from "./plan";
import { Town } from "./town";

const sans = Montserrat({ subsets: ["latin"], variable: "--font-map" });

export default function ContactMapPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <header className={s.top}>
        <a href="#home" className={s.logo}>
          wick.
        </a>
        <nav aria-label="Main">
          <a href="#lamps">lamps</a>
          <a href="#repairs">repairs</a>
          <a href="#contact" aria-current="page">
            contact
          </a>
        </nav>
      </header>

      <Town ways={ways}>
        <FlatMap />
      </Town>

      <div className={s.words}>
        <div className={s.pair}>
          <div>
            <h1>Come by, or write</h1>
            <address className={s.facts}>
              <p>
                Wick lamp repair
                <br />
                41 Tanner Quay, second bell
              </p>
              <p>
                <a href="tel:+15550148">555 0148</a>
                <a href="mailto:hello@wick.example">hello@wick.example</a>
              </p>
              <Hours />
            </address>
          </div>
          <Letter />
        </div>
      </div>

      <footer className={s.foot}>
        <b>wick.</b>
        <p>Bring the lamp and the shade. We look at it while you wait.</p>
      </footer>
    </main>
  );
}
