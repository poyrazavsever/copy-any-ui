import { Lexend } from "next/font/google";
import type { CSSProperties } from "react";
import { Checklist } from "./checklist";
import { Day } from "./day";
import { Header, Hero } from "./hero";
import s from "./movers-boxes.module.css";
import { Request } from "./request";
import { Shop } from "./shop";
import { Storage } from "./storage";
import { MoveProvider } from "./store";
import { Sums } from "./sums";

const lexend = Lexend({ subsets: ["latin"], weight: "variable" });

const theme = {
  "--sec-bg": "#1746dc",
  "--sec-fg": "#ffffff",
  "--sec-muted": "#d3ddff",
  "--sec-accent": "#ffb48f",
  "--sec-accent-fg": "#0c1e5b",
  "--sec-paper": "#ffffff",
  "--sec-pale": "#e9eeff",
  "--sec-ink": "#0c1e5b",
  "--sec-ink-soft": "#46558c",
  "--sec-line": "#c5d0f5",
  "--sec-line-on-bg": "#5f82ee",
  "--ill-white": "#ffffff",
  "--ill-pale": "#cfdaff",
  "--ill-sky": "#8ea9fb",
  "--ill-blue": "#3a62e6",
  "--ill-deep": "#0c2478",
  "--ill-bay": "#0b2688",
  "--ill-rail": "#1c3ca8",
  "--ill-tyre": "#081a5c",
  "--ill-peach": "#ffb48f",
  "--ill-coral": "#f28d62",
  "--font-display": lexend.style.fontFamily,
  "--font-body": lexend.style.fontFamily,
} as CSSProperties;

export default function MoversBoxesPage() {
  return (
    <MoveProvider>
      <div className={s.root} style={theme} id="top">
        <Header />
        <main>
          <Hero />
          <Sums />
          <Day />
          <Shop />
          <Checklist />
          <Storage />
          <Request />
        </main>
        <footer className={s.footer}>
          <p className={s.sign}>
            We carry it out.
            <br />
            We carry it in.
          </p>
          <div>
            <h2>Both Ends Removals</h2>
            <p>
              6 Bobbin Yard
              <br />
              Hoxley Bridge
            </p>
          </div>
          <div>
            <h2>Office</h2>
            <p>
              Monday to Friday, 8:00 to 18:00
              <br />
              Saturday, 9:00 to 13:00
            </p>
            <p>
              <a href="tel:+441632960594">01632 960594</a>
              <br />
              <a href="mailto:hello@bothends.example">hello@bothends.example</a>
            </p>
          </div>
          <div>
            <h2>Stays off the van</h2>
            <p>
              Gas bottles, petrol, paint, pets, passports and jewellery. Keep the last two on you.
            </p>
          </div>
        </footer>
      </div>
    </MoveProvider>
  );
}
