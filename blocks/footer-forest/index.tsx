import { National_Park } from "next/font/google";
import s from "./footer-forest.module.css";
import { Forest } from "./forest";

const sans = National_Park({ subsets: ["latin"], variable: "--font-forest" });

const columns = [
  ["Stay", ["Sleep in the tower", "Huts and stoves", "Prices"]],
  ["Walk", ["Trail maps", "Fire risk today", "Bringing a dog"]],
  ["Help", ["Take a night watch", "Repair days", "Give"]],
] as const;

export default function FooterForestPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Forest
        title="Someone is always up, watching the trees."
        brand={
          <a className={s.brand} href="#top">
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path d="M2 10Q16 0 30 10Q16 7 2 10ZM6.5 12h19L22.5 20h-13ZM13 21.5h6L22 31h-3l-3-6-3 6h-3Z" />
            </svg>
            Farwatch
          </a>
        }
      >
        <address className={s.where}>
          <p>
            Ranger house, Fellside Road 6
            <br />
            Kirkmoor KM4 2TA
          </p>
          <a href="mailto:hello@farwatch.example">hello@farwatch.example</a>
          <a href="tel:+441632960148">01632 960 148</a>
        </address>
        <nav className={s.columns} aria-label="Footer">
          {columns.map(([title, links]) => (
            <div key={title}>
              <h3>{title}</h3>
              <ul>
                {links.map((l) => (
                  <li key={l}>
                    <a href={`#${l.toLowerCase().replaceAll(" ", "-")}`}>{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className={s.end}>
          <p>© 2026 Farwatch Trust</p>
          <a href="#privacy">Privacy</a>
          <a href="#access">Access</a>
        </div>
      </Forest>
    </main>
  );
}
