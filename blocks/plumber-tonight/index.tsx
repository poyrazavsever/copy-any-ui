import { Phone } from "lucide-react";
import { Epilogue } from "next/font/google";
import type { CSSProperties } from "react";
import { CallBar, Guarantee, PhotoForm } from "./contact";
import { PHONE, PHONE_HREF } from "./data";
import { Opening } from "./opening";
import { Pipe } from "./pipe";
import { Bathroom, SmallJobs } from "./planned";
import s from "./plumber-tonight.module.css";
import { TonightProvider } from "./tonight";
import { Arrival, PriceRing } from "./when";

const epilogue = Epilogue({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#6cd6bd",
  "--sec-fg": "#0a1b2e",
  "--sec-muted": "#17394a",
  "--sec-accent": "#0a1b2e",
  "--sec-accent-fg": "#ffffff",
  "--sec-sheet": "#ffffff",
  "--sec-pale": "#dcf5ee",
  "--sec-shade": "#52bfa6",
  "--sec-copper": "#c8713c",
  "--sec-copper-light": "#e39a68",
  "--sec-copper-deep": "#97491f",
  "--font-display": epilogue.style.fontFamily,
  "--font-body": epilogue.style.fontFamily,
} as CSSProperties;

export default function PlumberTonightPage() {
  return (
    <TonightProvider>
      <div className={s.root} style={theme} id="top">
        <Pipe />
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Handtight
          </a>
          <nav aria-label="Page">
            <a href="#prices">Prices</a>
            <a href="#jobs">Small jobs</a>
            <a href="#bathroom">Bathrooms</a>
            <a href="#photo">Send a photo</a>
          </nav>
          <a className={s.call} href={PHONE_HREF}>
            <Phone size={20} aria-hidden="true" />
            {PHONE}
          </a>
        </header>
        <main>
          <Opening />
          <Arrival />
          <PriceRing />
          <SmallJobs />
          <Bathroom />
          <PhotoForm />
          <Guarantee />
        </main>
        <footer className={s.footer}>
          <p>Handtight, 8 Osier Row, Sedgeport</p>
          <p>Phones day and night, workshop weekdays 8 to 18</p>
          <a href="mailto:hello@handtight.example">hello@handtight.example</a>
        </footer>
        <CallBar />
      </div>
    </TonightProvider>
  );
}
