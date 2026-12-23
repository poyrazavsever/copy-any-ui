import type { Metadata } from "next";
import { Geologica } from "next/font/google";
import { Build } from "./build";
import s from "./devtool.module.css";
import { Hiss } from "./hiss";
import { Metaballs } from "./metaballs";
import { Nav } from "./nav";
import { PixelText } from "./pixel-text";
import { Shelf } from "./shelf";

export const metadata: Metadata = { title: "Octet · Landing pages" };

const sans = Geologica({ subsets: ["latin"], weight: ["300", "400"], variable: "--font-octet" });

export default function DevtoolPage() {
  return (
    <div className={`${s.root} ${sans.variable}`} id="top">
      <header className={s.bar}>
        <a href="#top" className={s.logo} aria-label="Octet, back to top">
          <PixelText text="OCTET" />
        </a>
        <Nav />
      </header>

      <main>
        <Build />
        <Hiss />

        <section className={s.why} id="how" aria-labelledby="how-title">
          <Metaballs />
          <div className={s.whyText}>
            <h2 id="how-title" className={s.title}>
              How we work
            </h2>
            <p className={s.lead}>
              Two of us, one room above a bike shop in Ghent. We make an app when we need it
              ourselves, stop adding to it when it does its job, and then only fix it.
            </p>
            <details className={s.stack}>
              <summary>
                <span>See</span> what we build with
              </summary>
              <p>
                Rust for the parts that must not crash, Swift and GTK for the windows. No web view
                and no update service running in the background. Every release builds from one
                command, and we print the source of each on paper.
              </p>
            </details>
          </div>
        </section>

        <Shelf />
      </main>

      <footer className={s.footer}>
        <nav aria-label="Footer">
          <a href="#apps">The apps</a>
          <a href="#how">About</a>
          <a href="#write">Contact</a>
        </nav>
        <p>
          © Octet Software, Sleepstraat 88, Ghent. Write to{" "}
          <a href="mailto:post@octet.example">post@octet.example</a>
        </p>
        <a href="#top">Back to top</a>
      </footer>
    </div>
  );
}
