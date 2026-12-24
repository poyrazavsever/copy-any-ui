import { Albert_Sans } from "next/font/google";
import { Buoys } from "./buoys";
import s from "./footer-half.module.css";

const sans = Albert_Sans({ subsets: ["latin"], variable: "--font-half" });

const piers = [
  { town: "Rotterdam", lines: ["Pontoon 4, Oude Lijnbaan", "3024 Rotterdam"], mail: "rotterdam" },
  { town: "Aarhus", lines: ["Shed 11, Nordre Kaj", "8000 Aarhus"], mail: "aarhus" },
];

export default function FooterHalfPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <section className={s.band}>
        <h1>
          Got an idea <strong>that floats?</strong>
        </h1>
        <nav aria-label="Get in touch">
          <a href="mailto:hello@dobli.example">Write to us</a>
          <a href="#jobs">Jobs</a>
        </nav>
      </section>

      <footer className={s.foot}>
        <Buoys>
          <nav aria-label="Pages" className={s.pages}>
            <a href="#harbour-baths">Harbour baths</a>
            <a href="#jetties">Jetties</a>
            <a href="#journal">Journal</a>
          </nav>
          <div className={s.piers}>
            {piers.map((p) => (
              <address key={p.town}>
                <strong>{p.town}</strong>
                {p.lines.map((l) => (
                  <span key={l}>{l}</span>
                ))}
                <a href={`mailto:${p.mail}@dobli.example`}>{p.mail}@dobli.example</a>
              </address>
            ))}
          </div>
          <div className={s.small}>
            <p>© 2026 Dobli</p>
            <a href="#terms">Terms</a>
            <a href="#privacy">Privacy</a>
          </div>
        </Buoys>
      </footer>
    </main>
  );
}
