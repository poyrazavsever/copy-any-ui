import type { Metadata } from "next";
import { Source_Serif_4 } from "next/font/google";
import type { CSSProperties } from "react";
import { Fees } from "./fees";
import { FirstHour } from "./first-hour";
import { Header } from "./header";
import { Hero } from "./hero";
import s from "./law.module.css";
import { Letter } from "./letter";
import { Sorter } from "./sorter";

export const metadata: Metadata = { title: "Hollis & Marsh · Landing pages" };

const serif = Source_Serif_4({ subsets: ["latin"], axes: ["opsz"] });

const theme = {
  "--page-bg": "#0a2036",
  "--page-fg": "#d9d6cb",
  "--page-muted": "#a3aeb8",
  "--page-accent": "#efeadd",
  "--page-accent-fg": "#0f2a44",
  "--paper": "#efeadd",
  "--paper-shade": "#dfd8c6",
  "--ink": "#13293f",
  "--ink-soft": "#4c5b69",
  "--tab": "#0f4470",
  "--rule": "rgba(217, 214, 203, 0.28)",
  "--ink-rule": "rgba(19, 41, 63, 0.24)",
  "--shade": "rgba(3, 12, 22, 0.5)",
  "--font-display": serif.style.fontFamily,
  "--font-body": serif.style.fontFamily,
} as CSSProperties;

const lawyers = [
  ["Miriam Hollis", "Leases, boundaries and the neighbour’s extension."],
  ["Edwin Marsh", "Wills, probate and houses left to four cousins."],
  ["Ruth Adeyemi", "Employment, contracts and invoices nobody paid."],
];

export default function LawPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <Header />
      <main>
        <Hero />
        <Sorter />
        <FirstHour />
        <Fees />
        <section className={s.people} id="lawyers" aria-labelledby="lawyers-title">
          <h2 id="lawyers-title">Whoever picks up your file keeps it until the end</h2>
          <ul>
            {lawyers.map(([name, does]) => (
              <li key={name}>
                <h3>{name}</h3>
                <p>{does}</p>
              </li>
            ))}
          </ul>
        </section>
        <Letter />
      </main>
      <footer className={s.footer}>
        <p className={s.footName}>Hollis &amp; Marsh</p>
        <address>
          14 Harbour Row, second floor
          <br />
          Above the chandler’s
        </address>
        <p>
          Monday to Thursday, 9 to 5
          <br />
          Friday until 1
        </p>
        <p>
          <a href="tel:+441632960144">01632 960 144</a>
          <br />
          <a href="mailto:office@hollismarsh.example">office@hollismarsh.example</a>
        </p>
      </footer>
    </div>
  );
}
