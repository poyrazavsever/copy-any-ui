import { Kumbh_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./city-aquarium.module.css";
import { Feeding } from "./feeding";
import { House } from "./house";
import { Tank } from "./tank";
import { Tickets } from "./tickets";
import { VisitProvider } from "./visit";

const kumbh = Kumbh_Sans({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#ffffff",
  "--page-fg": "#07283a",
  "--page-muted": "#466273",
  "--page-accent": "#ff6f5b",
  "--page-accent-fg": "#2b0a10",
  "--page-night": "#020d1c",
  "--page-aqua": "#2cc4d2",
  "--page-pale": "#dff5f6",
  "--page-line": "#c5d8de",
  "--font-display": kumbh.style.fontFamily,
  "--font-body": kumbh.style.fontFamily,
} as CSSProperties;

export default function CityAquariumPage() {
  return (
    <VisitProvider>
      <div className={s.root} style={theme}>
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Pumphouse Aquarium
          </a>
          <nav aria-label="Main">
            <a href="#tanks">Tanks</a>
            <a href="#feeding">Feeding</a>
            <a href="#quiet">Quiet hour</a>
            <a href="#way">Way in</a>
            <a href="#tickets">Tickets</a>
          </nav>
        </header>

        <main id="top">
          <section className={s.hero}>
            <Tank />
            <div className={s.welcome}>
              <h1>A morning with the jellyfish</h1>
              <p>Six tanks, one old pumping station. Open today from 10:00 to 17:00.</p>
              <a className={s.button} href="#tickets">
                Tickets from £9
              </a>
            </div>
          </section>

          <House />
          <Feeding />
          <Tickets />

          <section className={s.quiet} id="quiet" aria-labelledby="quiet-title">
            <p className={s.nine} data-hours="9–10" aria-hidden="true" />
            <div>
              <h2 id="quiet-title">The quiet hour</h2>
              <p>
                Every Sunday from nine to ten, before we open. Thirty people at most, the lamps
                turned down, no music, no talks, no hand dryers. For everyone who finds museums
                loud. The same price, and you can stay on.
              </p>
              <p>
                There is a small room with a door and two beanbags beside the seagrass, all day,
                every day.
              </p>
            </div>
          </section>

          <section className={s.care} aria-labelledby="care-title">
            <h2 id="care-title">What we promise the animals</h2>
            <ol>
              <li>
                <h3>No tricks</h3>
                <p>Feeding is feeding. Nobody jumps, nobody waves.</p>
              </li>
              <li>
                <h3>A place to hide</h3>
                <p>In every tank. If you cannot find the octopus, it is having a good day.</p>
              </li>
              <li>
                <h3>Local and small</h3>
                <p>Nothing that needs an ocean. All six live along our own coasts.</p>
              </li>
              <li>
                <h3>No knocking</h3>
                <p>That one is for you. Fish feel a tap on the glass with their whole side.</p>
              </li>
            </ol>
          </section>

          <section className={s.way} id="way" aria-labelledby="way-title">
            <h2 id="way-title">Look for the chimney</h2>
            <dl>
              <div>
                <dt>Open</dt>
                <dd>
                  Tuesday to Sunday, 10:00 to 17:00. Last way in 16:00. Mondays we clean the glass.
                </dd>
              </div>
              <div>
                <dt>Find us</dt>
                <dd>
                  Engine Quay 2, Larksmouth. Tram 4 to Lock Bridge, then three minutes along the
                  water.
                </dd>
              </div>
              <div>
                <dt>Stairs</dt>
                <dd>
                  Fifty-four, or the lift from the shop. Prams stay upstairs on busy days, we lend
                  slings.
                </dd>
              </div>
              <div>
                <dt>Ask</dt>
                <dd>
                  <a href="tel:+441632960266">01632 960266</a>
                  <br />
                  <a href="mailto:hi@pumphouse.example">hi@pumphouse.example</a>
                </dd>
              </div>
            </dl>
          </section>
        </main>

        <footer className={s.footer}>
          <p className={s.brand}>Pumphouse Aquarium</p>
          <p>Run by a charity. Your ticket pays for the fish and the salt.</p>
        </footer>
      </div>
    </VisitProvider>
  );
}
