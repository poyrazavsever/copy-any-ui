import { Afacad_Flux } from "next/font/google";
import type { CSSProperties } from "react";
import { Box } from "./box";
import { MARKETS } from "./data";
import { Harvest } from "./harvest";
import { Hero } from "./hero";
import s from "./honey-farm.module.css";
import { ShelfProvider } from "./shelf";

const afacad = Afacad_Flux({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#ffffff",
  "--page-fg": "#2b1509",
  "--page-muted": "#6b5548",
  "--page-accent": "#2b1509",
  "--page-accent-fg": "#ffffff",
  "--page-gold": "#efb437",
  "--page-pale": "#fbeebc",
  "--page-line": "#e5dfdb",
  "--font-display": afacad.style.fontFamily,
  "--font-body": afacad.style.fontFamily,
} as CSSProperties;

/** Bees in a colony through the year, in thousands, January to December. Rounded, a usual year. */
const BEES = [10, 9, 11, 18, 32, 46, 50, 42, 28, 18, 13, 11];
const at = (i: number): [number, number] => [(i / 11) * 1200, 400 - BEES[i] * 7.2];
const swarm = BEES.map((_, i) => at(i)).reduce((d, [x, y], i, all) => {
  if (!i) return `M${x} ${y}`;
  const [ax, ay] = all[i - 1];
  const before = all[i - 2] ?? all[i - 1];
  const after = all[i + 1] ?? all[i];
  const c = [ax + (x - before[0]) / 6, ay + (y - before[1]) / 6];
  const e = [x - (after[0] - ax) / 6, y - (after[1] - ay) / 6];
  return `${d}C${[...c, ...e, x, y].map((n) => n.toFixed(1)).join(" ")}`;
}, "");

export default function HoneyFarmPage() {
  return (
    <ShelfProvider>
      <div className={s.root} style={theme}>
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Sallow &amp; Ling
          </a>
          <nav aria-label="Main">
            <a href="#honeys">Honeys</a>
            <a href="#hive">The hive</a>
            <a href="#spun">How it is spun</a>
            <a href="#markets">Markets</a>
            <a href="#box">Your box</a>
          </nav>
        </header>

        <main id="top">
          <Hero />
          <Harvest />

          <section className={s.hive} id="hive" aria-labelledby="hive-title">
            <h2 id="hive-title">A hive breathes in and out once a year</h2>
            <div className={s.curve}>
              <svg viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true">
                <path d={`${swarm}V400H0Z`} className={s.swarm} />
              </svg>
              <ol>
                <li>
                  <b>10,000</b>
                  <span>January. They hold on to each other and shiver to keep warm.</span>
                </li>
                <li>
                  <b>18,000</b>
                  <span>April. Willow is out. The queen lays again.</span>
                </li>
                <li>
                  <b>50,000</b>
                  <span>July. Every flower within three miles has been visited.</span>
                </li>
                <li>
                  <b>18,000</b>
                  <span>October. We leave them 20 kg of their own honey.</span>
                </li>
              </ol>
            </div>
            <p className={s.note}>Bees in one of our colonies in a usual year, rounded.</p>
          </section>

          <section className={s.spun} id="spun" aria-labelledby="spun-title">
            <svg viewBox="0 0 600 600" aria-hidden="true">
              <circle cx="300" cy="300" r="292" className={s.drum} />
              <circle cx="300" cy="300" r="276" className={s.wall} />
              <circle cx="300" cy="300" r="250" className={s.steel} />
              {[0, 90, 180, 270].map((turn) => (
                <g key={turn} transform={`rotate(${turn + 14} 300 300)`}>
                  <rect x="176" y="110" width="248" height="34" className={s.wood} />
                  <rect x="196" y="115" width="208" height="24" className={s.comb} />
                  <path
                    d="M212 110C206 90 190 74 168 66M276 110C272 88 262 70 246 54M344 110C342 86 336 68 324 50"
                    className={s.fling}
                  />
                </g>
              ))}
              <path
                d="M300 300L300 127M300 300L473 300M300 300L300 473M300 300L127 300"
                className={s.arm}
                transform="rotate(14 300 300)"
              />
              <circle cx="300" cy="300" r="26" className={s.hub} />
            </svg>
            <div>
              <h2 id="spun-title">Spun, sieved, left alone</h2>
              <p>
                The drum turns, the honey flies to the wall and runs down. It is never warmer than
                the hive was.
              </p>
              <dl>
                <div>
                  <dt>35°</dt>
                  <dd>The warmest it ever gets, the same as the middle of a hive in summer</dd>
                </div>
                <div>
                  <dt>8 min</dt>
                  <dd>Four frames at a time, turned over once</dd>
                </div>
                <div>
                  <dt>2 days</dt>
                  <dd>In the tank, until the air has come up</dd>
                </div>
              </dl>
            </div>
          </section>

          <Box />

          <section className={s.markets} id="markets" aria-labelledby="markets-title">
            <h2 id="markets-title">Or come and taste first</h2>
            <ul>
              {MARKETS.map((m) => (
                <li key={m.place}>
                  <h3>{m.place}</h3>
                  <p>{m.when}</p>
                  <p>{m.note}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className={s.asked} aria-labelledby="asked-title">
            <div className={s.babies}>
              <h2 id="asked-title">Not for babies</h2>
              <p>
                Please give no honey, ours or any other, to a child under one year old. It can carry
                spores that a very young gut cannot deal with.
              </p>
            </div>
            <div className={s.questions}>
              <details open>
                <summary>My jar has gone hard. Is it off?</summary>
                <p>
                  No. Most honey sets sooner or later, blossom first. Stand the jar in warm water,
                  under 40°, and stir now and then until it runs.
                </p>
              </details>
              <details>
                <summary>Is it raw?</summary>
                <p>
                  We do not heat it above hive warmth and we only sieve out the wax. Pollen stays
                  in, which is why a jar can look a little cloudy.
                </p>
              </details>
              <details>
                <summary>How long does it keep?</summary>
                <p>
                  Lid on, out of the sun, no wet spoons: for years. We print a date two years ahead
                  because we have to print one.
                </p>
              </details>
              <details>
                <summary>Can I choose the same honey six times?</summary>
                <p>Yes, as long as that month has jars left.</p>
              </details>
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <p className={s.brand}>Sallow &amp; Ling</p>
          <p>
            Sallow is the willow that feeds them first. Ling is the heather that feeds them last.
          </p>
          <address>
            Garth End, Moor Road
            <br />
            Orrindale
          </address>
          <p>
            <a href="tel:+441632960351">01632 960351</a>
            <br />
            <a href="mailto:bees@sallowandling.example">bees@sallowandling.example</a>
          </p>
        </footer>
      </div>
    </ShelfProvider>
  );
}
