import { Bai_Jamjuree } from "next/font/google";
import type { CSSProperties } from "react";
import { Booking, Dock } from "./booking";
import { Bring } from "./bring";
import { Day } from "./day";
import { Hero } from "./hero";
import s from "./phone-repair.module.css";
import { Spares } from "./spares";
import { ShopProvider } from "./state";
import { Stock } from "./stock";

const face = Bai_Jamjuree({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#1d0f4e",
  "--sec-muted": "#5c5380",
  "--sec-accent": "#c8ff1f",
  "--sec-accent-fg": "#1d0f4e",
  "--sec-violet": "#5a35f2",
  "--sec-pale": "#cfc4ff",
  "--sec-edge": "#8f78f7",
  "--sec-line": "#d9d4ea",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

const PROMISES = [
  [
    "We never ask for your passcode.",
    "You unlock the phone for the test and you hold it while we look. Leaving it with us? Many newer phones have a repair mode that hides your things. We show you where it is.",
  ],
  [
    "We do not open your photos.",
    "To test a camera we take one picture of the wall and delete it in front of you.",
  ],
  [
    "We copy nothing unless you ask.",
    "If you want your data moved to another phone, you sit next to it while it runs.",
  ],
];

export default function PhoneRepairPage() {
  return (
    <ShopProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Face Down
          </a>
          <nav aria-label="Main">
            <a href="#prices">Prices</a>
            <a href="#privacy">Your data</a>
            <a href="#phones">Phones for sale</a>
            <a href="#visit">Find us</a>
          </nav>
          <a className={s.call} href="tel:+441632960694">
            01632 960694
          </a>
        </header>

        <main>
          <Hero />
          <Day />
          <Spares />

          <section className={s.privacy} id="privacy" aria-labelledby="privacy-title">
            <h2 id="privacy-title">Your phone knows a lot. We do not want to.</h2>
            <dl>
              {PROMISES.map(([promise, how]) => (
                <div key={promise}>
                  <dt>{promise}</dt>
                  <dd>{how}</dd>
                </div>
              ))}
            </dl>
          </section>

          <Stock />
          <Booking />
          <Bring />
        </main>

        <footer className={s.footer} id="visit">
          <address>
            8 Halfmoon Street
            <br />
            Orsley
          </address>
          <p>
            Tuesday to Saturday
            <br />
            9:30 to 18:30
          </p>
          <p>
            <a href="tel:+441632960694">01632 960694</a>
            <br />
            <a href="mailto:bench@facedown.example">bench@facedown.example</a>
          </p>
          <p>
            Walk in any time. Booked phones go first, and folding phones need a quote before we
            start.
          </p>
        </footer>
        <Dock />
      </div>
    </ShopProvider>
  );
}
