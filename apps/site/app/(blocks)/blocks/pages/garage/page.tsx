import { ArrowDown } from "lucide-react";
import type { Metadata } from "next";
import { Instrument_Sans, Oswald } from "next/font/google";
import type { CSSProperties } from "react";
import { CallForm } from "./call-form";
import s from "./garage.module.css";
import { Header } from "./nav";
import { Prices } from "./prices";
import { HeroWheel, Torque } from "./rolling";
import { Bite, Slope, Tab } from "./shapes";

/*
 * Photos, Unsplash: photo-1691840204491-f5c608613b68 (workshop), photo-1609511583488-e13c95c04aa0 (hub),
 * photo-1771931108199-012bede25cee (car park). The wheel is our own render, in layers.
 */

const display = Oswald({ subsets: ["latin"], weight: ["400", "500", "600"] });
const body = Instrument_Sans({ subsets: ["latin"] });

export const metadata: Metadata = { title: "Kerbline · Landing pages" };

const theme = {
  "--page-bg": "#ffffff",
  "--page-fg": "#121311",
  "--page-muted": "#50534c",
  "--page-accent": "#ecf522",
  "--page-accent-fg": "#121311",
  "--page-dark": "#0b0c0a",
  "--page-dark-fg": "#ffffff",
  "--page-dark-muted": "#b9bcb1",
  "--page-grey": "#c9ccc1",
  "--page-road": "#2c2f2b",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function GaragePage() {
  return (
    <div className={s.root} style={theme} id="top">
      <Header />
      <main>
        <section className={s.hero}>
          <div className={s.heroText}>
            <h1>
              <em>Four new tyres</em>
              <br />
              in forty minutes
            </h1>
            <p>
              Tyres, brakes, tracking and air con. Four ramps, two compressors and a kettle that is
              always on.
            </p>
            <p className={s.where}>
              You will find us at <em>19 Foundry Lane, Sheffield</em>
            </p>
            <div className={s.walkin}>
              <Bite />
              <h2>Walk in before noon</h2>
              <p>No booking, first car first. After twelve, ring ahead and we will hold a ramp.</p>
              <a className={s.dark} href="#prices">
                Find my wheel size
              </a>
            </div>
          </div>
          <div className={s.heroArt}>
            <div className={s.slab}>
              <Bite />
            </div>
            {/* biome-ignore lint/performance/noImgElement: pre-sized webp */}
            <img
              src="/pages/garage/bay.webp"
              alt="The workshop at night, lifts up and wheels on the floor"
              width={1000}
              height={1002}
              fetchPriority="high"
            />
            <HeroWheel />
            <a className={s.round} href="#workshop" aria-label="On to the workshop">
              <ArrowDown aria-hidden />
            </a>
          </div>
        </section>

        <section id="workshop" className={s.workshop} aria-labelledby="workshop-title">
          <figure>
            {/* biome-ignore lint/performance/noImgElement: pre-sized webp */}
            <img
              src="/pages/garage/hub.webp"
              alt="A wet alloy wheel, its five bolts just tightened"
              width={1000}
              height={1100}
              loading="lazy"
            />
            <Slope />
          </figure>
          <div>
            <h2 id="workshop-title">
              We show you the part <br />
              before we change it
            </h2>
            <p>
              You get the price before we lift the car. If we find something else, we put the old
              part in your hand, tell you what it costs and how long you can leave it.
            </p>
            <p>Then you decide. Plenty of people drive off with a list and come back in spring.</p>
            <div className={s.warranty}>
              <h3>
                <em>12 months or 10,000 miles</em> on all our work
              </h3>
              <p>
                If it comes loose, squeaks or leaks in that time, bring it back. We redo it and you
                pay nothing.
              </p>
              <div>
                <Slope />
                <a className={s.round} href="#contact" aria-label="Get in touch about a repair">
                  <ArrowDown aria-hidden />
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="torque" className={s.black} aria-labelledby="torque-title">
          <Tab>
            <h2 id="torque-title">Tightened in a star</h2>
          </Tab>
          <Torque>
            <p className={s.lead}>
              <em>An air gun finds the thread.</em>
              <br />A person finishes the job.
            </p>
            <ul>
              <li>Never two neighbours in a row, so the wheel sits flat.</li>
              <li>Every bolt to the number in your handbook.</li>
              <li>Come back after 50 miles and we check them again, free.</li>
            </ul>
          </Torque>
        </section>

        <section id="fleets" className={s.fleet} aria-labelledby="fleet-title">
          <h2 id="fleet-title">Running five vehicles or more?</h2>
          <div>
            {/* biome-ignore lint/performance/noImgElement: pre-sized webp */}
            <img
              src="/pages/garage/fleet.webp"
              alt="A row of cars parked in an underground garage"
              width={1500}
              height={705}
              loading="lazy"
            />
            <p className={s.offer}>
              <strong>-15%</strong> off labour, on every job
            </p>
            <p>
              Taxis, vans, driving schools, the church minibus. One invoice a month, and we can fit
              at night.
            </p>
            <a href="#contact">Tell us what you drive</a>
            <div className={s.fleetCut}>
              <Slope />
            </div>
          </div>
        </section>

        <section id="prices" className={s.priceSection} aria-labelledby="prices-title">
          <h2 id="prices-title">What it costs, per wheel</h2>
          <Prices />
        </section>

        <section id="contact" className={s.black} aria-labelledby="contact-title">
          <Tab>
            <h2 id="contact-title">Come round</h2>
          </Tab>
          <div className={s.contact}>
            <div className={s.facts}>
              <p>
                <strong>Phone</strong>
                <a href="tel:+441145550162">0114 555 0162</a>
              </p>
              <p>
                <strong>Address</strong>
                19 Foundry Lane, Sheffield S3 8QT
              </p>
              <p>
                <strong>Hours</strong>
                Monday to Saturday, 7:30 to 18:00
              </p>
            </div>
            <div className={s.map}>
              <svg
                viewBox="0 0 840 350"
                role="img"
                aria-label="Map: Foundry Lane runs off Mill Road, by the canal bridge"
              >
                <g className={s.blocks}>
                  <path d="M-20 -20H150L120 90L-20 70Z M180 -20H330L322 118L148 96Z M360 -20H560L540 150L350 122Z M600 -20H860V96L572 154Z" />
                  <path d="M-20 100L112 118L78 250L-20 236Z M140 124L318 148L306 282L106 254Z M348 152L536 180L520 316L336 288Z M568 184L860 126V250L552 318Z" />
                  <path d="M-20 266L70 280L52 370H-20Z M100 284L304 312L298 370H80Z M334 318L516 346L512 370H328Z M548 348L860 280V370H545Z" />
                </g>
                <path className={s.canal} d="M-20 212C160 236 220 330 420 322S640 214 860 226" />
                <path className={s.way} d="M335 370L345 137L552 167L860 106" pathLength={1} />
                <g className={s.names}>
                  <text x="640" y="138" transform="rotate(-11.3 640 138)">
                    Mill Road
                  </text>
                  <text x="358" y="163" transform="rotate(8.2 358 163)">
                    Foundry Lane
                  </text>
                  <text x="694" y="246">
                    Canal
                  </text>
                </g>
                <path
                  className={s.pin}
                  d="M449 154C432 130 424 118 424 105A25 25 0 0 1 474 105C474 118 466 130 449 154Z"
                />
                <circle cx="449" cy="105" r="9" className={s.pinHole} />
              </svg>
              <Bite />
              <Slope />
            </div>
            <CallForm />
          </div>
        </section>
      </main>
      <footer className={s.footer}>
        <a href="#top" className={s.logo} aria-label="Kerbline, back to top">
          Kerb<span>line</span>
        </a>
        <p>Kerbline Tyre and Car Service, Sheffield</p>
        <p>Old tyres go to Rotherham and come back as playground floors.</p>
      </footer>
    </div>
  );
}
