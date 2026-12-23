import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import { Accounts } from "./accounts";
import { Control } from "./control";
import s from "./fintech.module.css";
import { Hero } from "./hero";
import { Nav } from "./nav";
import { Order } from "./order";
import { Services } from "./services";

export const metadata: Metadata = { title: "Tessel · Landing pages" };

const sans = Host_Grotesk({ subsets: ["latin"], variable: "--font-tessel" });

/** Lit squares along the bottom of the footer: column, row. */
const edge = [
  [0, 1],
  [1, 0],
  [3, 1],
  [4, 0],
  [5, 0],
  [5, 1],
  [7, 1],
  [9, 0],
  [10, 1],
  [13, 1],
  [14, 0],
  [15, 1],
  [17, 0],
  [18, 1],
  [20, 1],
  [22, 1],
  [23, 0],
  [24, 1],
  [26, 0],
  [27, 0],
  [30, 1],
  [31, 0],
  [33, 1],
  [34, 0],
  [36, 1],
  [37, 0],
  [38, 1],
  [41, 0],
  [42, 1],
  [44, 1],
  [45, 0],
  [47, 1],
];

function Mark() {
  return (
    <svg viewBox="0 0 44 28" width="44" height="28" fill="currentColor" aria-hidden="true">
      <path d="M0 0h13v28H0zM15 0h29v28H15zM29 3v22h12V3z" fillRule="evenodd" />
    </svg>
  );
}

export default function FintechPage() {
  return (
    <div className={`${s.root} ${sans.variable}`} id="top">
      <header className={s.bar}>
        <a href="#top" className={s.logo}>
          <Mark /> Tessel
        </a>
        <Nav />
      </header>
      <main>
        <Hero />
        <Services />
        <Accounts />
        <Control />
        <Order />
      </main>
      <footer className={s.footer}>
        <div className={s.footerInner}>
          <p className={s.about}>
            <Mark />
            Tessel Bank, Keizersgracht 212, Amsterdam. Deposits up to €100,000 are covered by the
            Dutch guarantee scheme.
          </p>
          <nav aria-label="Footer">
            <a href="#services">What it does</a>
            <a href="#accounts">Accounts</a>
            <a href="#control">Control</a>
            <a href="#order">Order</a>
          </nav>
          <p className={s.help}>
            People answer from 7 to 23, every day.
            <a href="tel:+31205550142">020 555 01 42</a>
            <a href="mailto:hello@tessel.example">hello@tessel.example</a>
          </p>
        </div>
        <div className={s.edge} aria-hidden="true">
          {edge.map(([c, r]) => (
            <i key={`${c}-${r}`} style={{ gridColumn: c + 1, gridRow: r + 1 }} />
          ))}
        </div>
        <p className={s.legal}>© 2026 Tessel Bank</p>
      </footer>
    </div>
  );
}
