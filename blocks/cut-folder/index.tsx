import { Funnel_Display } from "next/font/google";
import s from "./cut-folder.module.css";
import { Folder } from "./folder";

const sans = Funnel_Display({ subsets: ["latin"], variable: "--font-folder" });

export default function CutFolderHero() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Folder>
        <header className={s.head}>
          <nav aria-label="Main">
            <a href="#work" aria-current="page">
              Work
            </a>
            <a href="#studio">Studio</a>
            <a href="#write">Write to me</a>
          </nav>
        </header>
      </Folder>
    </main>
  );
}
