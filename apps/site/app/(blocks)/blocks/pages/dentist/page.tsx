import { Host_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { Booking, PickTreatment } from "./booking";
import s from "./dentist.module.css";
import { Nav } from "./nav";
import { Plan } from "./plan";
import { Tooth } from "./tooth";

const face = Host_Grotesk({ subsets: ["latin"], weight: ["300", "400", "500"] });

export const metadata = blockMetadata("pages", "dentist");

const theme = {
  "--page-bg": "#fbfcfd",
  "--page-fg": "#16191c",
  "--page-muted": "#56616c",
  "--page-accent": "#16191c",
  "--page-accent-fg": "#ffffff",
  "--page-frame": "#dde3e7",
  "--page-ice": "#cfd9e0",
  "--page-sky": "#a3c6e2",
  "--page-ghost": "#8fb4d1",
  "--page-steel": "#3c678b",
  "--page-ink-soft": "#3d4853",
  "--page-light": "#ffffff",
  "--page-pale": "#e9f3f8",
  "--page-dark": "#191b1d",
  "--page-dark-card": "#2c2f32",
  "--page-dark-line": "#474b4f",
  "--page-dark-muted": "#b4bbc1",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

const FACTS = [
  ["£55", "check-up with X-rays, nothing added after"],
  ["45", "minutes set aside for a first visit"],
  ["3", "visits from first scan to a finished implant"],
  ["10", "years we repair a crown for free"],
];

// Photos: Unsplash photo-1698749778813-ad5f2814e50f (mirror), photo-1777446523856-e7acffa844a7
// (brushes), photo-1777446899714-c26de766dffd (braces), cropped and cooled to match.
const TREATMENTS = [
  {
    name: "Check-up",
    price: "£55",
    text: "We count, photograph and look under every filling. You see the pictures on the screen while we talk.",
    src: "mirror",
    alt: "A dentist's mirror in front of a softly lit treatment room",
  },
  {
    name: "Cleaning",
    price: "£60",
    text: "Forty minutes with the hygienist: scale, polish, and an honest word about your flossing.",
    src: "brushes",
    alt: "Bamboo toothbrushes in a glass jar beside a sprig of eucalyptus",
  },
  {
    name: "Straightening",
    price: "from £1,900",
    text: "Fixed braces or clear trays. You try both on a model of your own teeth before choosing.",
    src: "braces",
    alt: "A model of a full set of teeth wearing a wire brace",
  },
];

export default function DentistPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <div className={s.sheet}>
        <Nav />
        <main>
          <section className={s.hero} aria-labelledby="hero-title">
            <span className={s.ghost} aria-hidden="true">
              Halden
            </span>
            <h1 id="hero-title">
              <span className={s.left}>
                <span>A new tooth</span> <em>made to</em>
              </span>{" "}
              <span className={s.right}>
                <em>feel like</em> <span>your own</span>
              </span>
            </h1>
            <Tooth />
            <div className={s.intro}>
              <p>
                Halden is a four-chair practice in Leith. We fit implants, and look after everything
                around them.
              </p>
              <a href="#visit" className={s.button}>
                Book a visit
              </a>
            </div>
            <p className={s.hours}>
              Mon to Fri, 8:00 to 18:00
              <br />
              Sat, 9:00 to 13:00
            </p>
          </section>

          <section className={s.facts} aria-labelledby="facts-title">
            <h2 id="facts-title" className={s.hidden}>
              What to expect
            </h2>
            <dl>
              {FACTS.map(([figure, text]) => (
                <div key={text}>
                  <dt>{figure}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className={s.treatments} id="treatments" aria-labelledby="treatments-title">
            <div className={s.treatmentsTop}>
              <h2 id="treatments-title">Most days it is not an implant. It is one of these.</h2>
              <p>
                You get the price in writing before anyone picks up a tool. If a tooth can wait, we
                say so and put a date in the diary.
              </p>
            </div>
            <ul>
              {TREATMENTS.map(({ name, price, text, src, alt }) => (
                <li key={name}>
                  <div className={s.shot}>
                    {/* biome-ignore lint/performance/noImgElement: a block is one file with plain images */}
                    <img
                      src={`/pages/dentist/${src}.webp`}
                      alt={alt}
                      width={800}
                      height={796}
                      loading="lazy"
                    />
                  </div>
                  <div className={s.treatment}>
                    <h3>{name}</h3>
                    <p>{text}</p>
                    <div>
                      <span>{price}</span>
                      <PickTreatment name={name} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className={s.plan} id="plan" aria-labelledby="plan-title">
            <Plan />
          </section>

          <section className={s.visit} id="visit" aria-labelledby="visit-title">
            <div className={s.visitText}>
              <h2 id="visit-title">Come in, sit down, and we will look before we talk.</h2>
              <address>
                <span>
                  8 Timber Quay, Leith
                  <br />
                  Edinburgh EH6
                </span>
                <span>
                  <a href="tel:+441315550142">0131 555 0142</a>
                  <a href="mailto:hello@halden.example">hello@halden.example</a>
                </span>
              </address>
              <p>In pain? Ring before 9:00 and we will see you the same day.</p>
            </div>
            <Booking />
          </section>
        </main>
        <footer className={s.footer}>
          <span>Halden Dental, 2026</span>
          <nav aria-label="Footer">
            <a href="#treatments">Treatments</a>
            <a href="#plan">Family plan</a>
            <a href="#visit">Find us</a>
            <a href="#top">Back to top</a>
          </nav>
        </footer>
      </div>
    </div>
  );
}
