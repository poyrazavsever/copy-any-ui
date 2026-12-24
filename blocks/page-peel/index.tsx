import { Figtree, Newsreader } from "next/font/google";
import s from "./page-peel.module.css";
import { Peel } from "./peel";

const serif = Newsreader({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-peel-display",
});
const sans = Figtree({ subsets: ["latin"], variable: "--font-peel-body" });

export default function PagePeelHero() {
  return (
    <main className={`${s.root} ${serif.variable} ${sans.variable}`}>
      <Peel>
        <h1 className={s.title}>
          There’s more
          <br />
          underneath.
        </h1>
        <p className={s.lead}>
          Your garden diary is on the other side.
          <br />
          Pull the corner to get to it.
        </p>
        <footer className={s.foot}>
          <a href="#top" className={s.brand}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 22V10M12 14c-6 0-8-3-8-8 5 0 8 3 8 8ZM12 11c0-5 3-8 8-8 0 5-2 8-8 8Z" />
            </svg>
            Tansy
          </a>
          <a href="#terms">Terms</a>
          <a href="#privacy">Privacy</a>
        </footer>
      </Peel>
    </main>
  );
}
