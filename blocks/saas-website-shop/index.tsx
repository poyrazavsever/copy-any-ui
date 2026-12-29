import { Host_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { Address } from "./address";
import { HELP_PHONE } from "./data";
import { Edit } from "./edit";
import { Hero } from "./hero";
import { Leaving } from "./leaving";
import { Message } from "./message";
import { Morning } from "./morning";
import { Person } from "./person";
import { Prices } from "./prices";
import s from "./saas-website-shop.module.css";
import { ShopProvider } from "./store";

const sans = Host_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#0e1a4d",
  "--sec-muted": "#4d5880",
  "--sec-accent": "#1f45e0",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-deep": "#1836b8",
  "--sec-tint": "#edf1ff",
  "--sec-line": "#c9d2f2",
  "--sec-control": "#6b78a8",
  "--tomato": "#ff5137",
  "--tomato-fg": "#0e1a4d",
  "--error": "#b3240f",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

const LINKS = [
  ["#edit", "Editing"],
  ["#message", "Orders"],
  ["#address", "Domain"],
  ["#prices", "Prices"],
  ["#help", "Help"],
] as const;

export default function SaasWebsiteShopPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <header className={s.header}>
        <a className={s.brand} href="#top">
          <svg viewBox="0 0 28 28" aria-hidden="true">
            <path d="M0 0h28v12H0z" fill="var(--tomato)" />
            <path d="M0 14h13v14H0zM15 14h13v14H15z" fill="var(--sec-accent)" />
          </svg>
          Twelvish
        </a>
        <nav aria-label="Page">
          {LINKS.map(([href, text]) => (
            <a key={href} href={href}>
              {text}
            </a>
          ))}
        </nav>
        <a className={s.start} href="#start">
          Start free
        </a>
      </header>
      <ShopProvider>
        <main>
          <Hero />
          <Edit />
          <Message />
          <Address />
          <Prices />
          <Leaving />
          <Person />
          <Morning />
        </main>
      </ShopProvider>
      <footer className={s.footer}>
        <p>Twelvish, websites for small shops</p>
        <a href="mailto:hello@twelvish.example">hello@twelvish.example</a>
        <a href={`tel:${HELP_PHONE.replace(" ", "")}`}>{HELP_PHONE}</a>
      </footer>
    </div>
  );
}
