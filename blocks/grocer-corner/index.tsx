import { Rubik } from "next/font/google";
import type { CSSProperties } from "react";
import { Ask } from "./ask";
import { Basket } from "./basket";
import s from "./grocer-corner.module.css";
import { Hours } from "./hours";
import { PackSheet } from "./packs";
import { Shelves } from "./shelves";
import { ShopProvider } from "./shop-state";
import { Streets } from "./streets";

const rubik = Rubik({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#1c2b24",
  "--sec-muted": "#506058",
  "--sec-accent": "#d62f21",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-deep": "#a81f14",
  "--sec-leaf": "#13743a",
  "--sec-leaf-fg": "#ffffff",
  "--sec-leaf-deep": "#0e5c2d",
  "--sec-leaf-soft": "#d9ecdd",
  "--sec-wall": "#edf3ee",
  "--sec-board": "#d6e0d8",
  "--sec-line": "#cbd6ce",
  "--sec-shadow": "rgba(18, 40, 30, 0.2)",
  "--font-display": rubik.style.fontFamily,
  "--font-body": rubik.style.fontFamily,
} as CSSProperties;

/** Green and white scallops that hang from the red sign. */
function Awning() {
  return (
    <svg className={s.awning} aria-hidden="true" focusable="false">
      <defs>
        <pattern id="awning" width="112" height="44" patternUnits="userSpaceOnUse">
          <path d="M0 0h56v20a28 22 0 0 1-56 0z" fill="var(--sec-leaf)" />
          <path d="M56 0h56v20a28 22 0 0 1-56 0z" fill="var(--sec-bg)" />
        </pattern>
      </defs>
      <rect width="100%" height="44" fill="url(#awning)" />
    </svg>
  );
}

function Parcels() {
  return (
    <svg viewBox="0 0 420 260" aria-hidden="true" focusable="false">
      <path d="M20 96h230v164H20z" fill="#e0a868" />
      <path d="M112 96h46v164h-46z" fill="#c98b48" />
      <path d="M36 196h62v46H36z" fill="#ffffff" />
      <path d="M44 208h46M44 219h46M44 230h26" stroke="#1c2b24" strokeWidth="4" />
      <path d="M226 96h24v164h-24z" fill="rgba(18,40,30,0.13)" />
      <path d="M56 26h148v70H56z" fill="#ffffff" />
      <path d="M122 26h20v70h-20z" fill="#d62f21" />
      <path d="M188 26h16v70h-16z" fill="rgba(18,40,30,0.13)" />
      <path d="M270 156h130v104H270z" fill="#ffcf4d" />
      <path d="M270 194h130v18H270z" fill="#1c2b24" />
      <path d="M382 156h18v104h-18z" fill="rgba(18,40,30,0.13)" />
    </svg>
  );
}

function Phone() {
  return (
    <svg viewBox="0 0 260 260" aria-hidden="true" focusable="false">
      <rect x="66" y="10" width="128" height="250" rx="20" fill="#1c2b24" />
      <rect x="76" y="24" width="108" height="222" rx="9" fill="#ffffff" />
      <text x="130" y="118" textAnchor="middle" fontSize="44" fill="#1c2b24" className={s.packWord}>
        £10
      </text>
      <path d="M92 150h76v10H92zM92 170h50v10H92z" fill="#d9ecdd" />
      <path d="M76 204h108v33a9 9 0 0 1-9 9H85a9 9 0 0 1-9-9z" fill="#d62f21" />
      <path
        d="M117 225l9 9 17-18"
        fill="none"
        stroke="#ffffff"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Keys() {
  return (
    <svg viewBox="0 0 320 260" aria-hidden="true" focusable="false">
      <path d="M40 20h240v26H40z" fill="#ffffff" />
      <g fill="none" strokeLinecap="round" stroke="#1c2b24" strokeWidth="7">
        <path d="M100 38v20a10 10 0 0 0 20 0" />
        <path d="M212 38v20a10 10 0 0 0 20 0" />
      </g>
      <g fill="#ffcf4d">
        <path d="M110 62a34 34 0 1 1 0 68 34 34 0 0 1 0-68zm0 13a11 11 0 1 0 0 22 11 11 0 0 0 0-22z" />
        <path d="M101 126h18v104l-9 10-9-10z" />
        <path d="M119 176h17v13h-17zM119 199h12v13h-12z" />
      </g>
      <path d="M222 66v26" stroke="#ffffff" strokeWidth="4" />
      <path d="M222 88l28 24v84h-56v-84z" fill="#d62f21" />
      <circle cx="222" cy="111" r="6" fill="#13743a" />
      <text x="222" y="170" textAnchor="middle" fontSize="36" fill="#ffffff" className={s.packWord}>
        27
      </text>
    </svg>
  );
}

export default function GrocerCornerPage() {
  return (
    <div className={s.root} style={theme} id="top" data-shop>
      <PackSheet />
      <ShopProvider>
        <header className={s.sign} data-behind>
          <div className={s.signTop}>
            <a className={s.brand} href="#top">
              Tibbet’s
            </a>
            <nav aria-label="Main">
              <a href="#hours">Hours</a>
              <a href="#behind">Parcels and keys</a>
              <a href="#streets">Streets</a>
              <a href="tel:+441632960326">01632 960326</a>
            </nav>
          </div>
          <div className={s.signMain}>
            <h1>Everything until midnight</h1>
            <p>
              The corner shop on Pipkin Street, Ostley. Fill a basket and somebody is at your door
              in twenty minutes.
            </p>
          </div>
          <Awning />
        </header>

        <main>
          <div className={s.shop}>
            <Shelves />
            <Basket />
          </div>

          <Hours />

          <section className={s.behind} id="behind" aria-labelledby="behind-title" data-behind>
            <h2 id="behind-title">Also behind the counter</h2>
            <div className={s.counter}>
              <article>
                <Parcels />
                <p className={s.bigTag}>Free</p>
                <h3>Parcels</h3>
                <p>
                  Pick up and drop off until midnight. We keep a parcel for ten days. Bring the code
                  and something with your name on it.
                </p>
              </article>
              <article>
                <Phone />
                <p className={s.bigTag}>£5 to £50</p>
                <h3>Top-up</h3>
                <p>Mobile credit, electricity keys and gas cards, at the till while you wait.</p>
              </article>
              <article>
                <Keys />
                <p className={s.bigTag}>£2 a week</p>
                <h3>Keys left with us</h3>
                <p>
                  For the cleaner, a guest or yourself. The tag has a number, never your address.
                </p>
              </article>
            </div>
          </section>

          <Streets />
          <Ask />
        </main>

        <footer className={s.footer} data-behind>
          <p className={s.footBrand}>Tibbet’s</p>
          <address>
            2 Pipkin Street, corner of Larch Road
            <br />
            Ostley
          </address>
          <p>
            <a href="tel:+441632960326">01632 960326</a>
            <a href="mailto:shop@tibbets.example">shop@tibbets.example</a>
          </p>
          <a href="#top">Back to the shelves</a>
        </footer>
      </ShopProvider>
    </div>
  );
}
