import { Parkinsans } from "next/font/google";
import type { CSSProperties } from "react";
import { Cost } from "./cost";
import { Hero } from "./hero";
import { InkShapes } from "./ink";
import { Messages } from "./messages";
import s from "./saas-loyalty.module.css";
import { Setup } from "./setup";
import { Start } from "./start";
import { COFFEE, MONTHLY, pounds } from "./sums";
import { Till } from "./till";

const sans = Parkinsans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#3a1033",
  "--sec-muted": "#6f4a68",
  "--sec-accent": "#d62b1f",
  "--sec-accent-fg": "#ffffff",
  "--pink": "#ffdfdd",
  "--pink-deep": "#f5bdbb",
  "--plum-light": "#5a2a51",
  "--shade": "rgba(74, 6, 14, 0.42)",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

const LINKS = [
  ["#cost", "What it costs you"],
  ["#setup", "Your card"],
  ["#till", "At the till"],
  ["#messages", "Messages"],
  ["#price", "Price"],
] as const;

const KEPT = [
  ["A phone number or an email", "so the card survives a new phone"],
  ["The date of each stamp", "so you and they can check it"],
  ["A yes or no to messages", "and the day they said it"],
] as const;

const COVERS = Math.ceil(MONTHLY / (COFFEE.price - COFFEE.make));

export default function SaasLoyaltyPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <InkShapes />
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Thump
        </a>
        <nav aria-label="Page">
          {LINKS.map(([href, text]) => (
            <a key={href} href={href}>
              {text}
            </a>
          ))}
        </nav>
        <a className={s.make} href="#start">
          Make your card
        </a>
      </header>

      <main>
        <Hero />
        <Cost />
        <Setup />
        <Till />
        <Messages />

        <section className={s.data} id="data" aria-labelledby="data-title">
          <h2 id="data-title">We keep three things</h2>
          <dl>
            {KEPT.map(([what, why]) => (
              <div key={what}>
                <dt>{what}</dt>
                <dd>{why}</dd>
              </div>
            ))}
          </dl>
          <p>
            No names, no birthdays, no location. We do not sell any of it. A card without a stamp
            for twelve months is deleted, and a customer can delete theirs any day.
          </p>
        </section>

        <section className={s.price} id="price" aria-labelledby="price-title">
          <h2 id="price-title">
            <b>£{MONTHLY / 100}</b> a month for one shop
          </h2>
          <div className={s.terms}>
            <p>
              Any number of cards, plus VAT, stop whenever you like. At {pounds(COFFEE.price)} a
              coffee and {COFFEE.make}p to make it, {COVERS === 6 ? "six" : COVERS} coffees cover
              it.
            </p>
            <p>Free until fifty customers hold your card. We ask for no bank card before that.</p>
          </div>
          <div id="start" className={s.start}>
            <Start />
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <span>Thump, 8 Gannet Yard, Averley</span>
        <a href="mailto:hello@thump.example">hello@thump.example</a>
        <a href="tel:+441632960815">01632 960815</a>
      </footer>
    </div>
  );
}
