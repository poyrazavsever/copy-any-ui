import { Archivo } from "next/font/google";
import { Ribbon } from "./ribbon";
import s from "./ribbon-gallery.module.css";

const sans = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-ribbon" });

export default function RibbonGalleryHero() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Ribbon>
        <header className={s.head}>
          <a className={s.brand} href="#top">
            <svg viewBox="0 0 28 28" aria-hidden="true">
              <path d="M2 2h16v7H9v10H2ZM26 26H10v-7h9V9h7Z" />
            </svg>
            Ottil Brandt
          </a>
          <nav aria-label="Main">
            <a href="#projects">Projects</a>
            <a className={s.write} href="#write">
              Write to me
            </a>
          </nav>
        </header>
        <p className={s.about}>Prints of plain things, drawn by hand and printed one at a time.</p>
      </Ribbon>
    </main>
  );
}
