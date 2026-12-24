import { Hanken_Grotesk } from "next/font/google";
import s from "./footer-hills.module.css";
import { Hills } from "./hills";

const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hills" });

const columns = [
  ["Walks", ["Near you", "Along the coast", "Over the hills", "By train"]],
  ["App", ["iPhone", "Android", "Offline maps", "Prices"]],
  ["Company", ["About", "Rangers", "Jobs", "Press"]],
  ["Small print", ["Privacy", "Terms", "Accessibility"]],
] as const;

export default function FooterHillsPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Hills word="outby">
        <div className={s.about}>
          <a className={s.brand} href="#top">
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path d="M2 26C6 12 13 9 17 19 20 13 26 13 30 26Z" />
              <circle cx="22" cy="7.5" r="4" />
            </svg>
            Outby
          </a>
          <p>Walks that begin at your own front door.</p>
        </div>
        <nav className={s.links} aria-label="Footer">
          {columns.map(([title, links]) => (
            <div key={title}>
              <h2>{title}</h2>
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
        <p className={s.right}>© 2026 Outby</p>
      </Hills>
    </main>
  );
}
