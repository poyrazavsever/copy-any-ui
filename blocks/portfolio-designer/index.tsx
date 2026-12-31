import { Host_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { CopyEmail } from "./copy-email";
import { WorkIndex } from "./index-list";
import s from "./portfolio-designer.module.css";

const face = Host_Grotesk({ subsets: ["latin"], weight: ["400", "500"] });

const theme = {
  "--page-bg": "#fbfaf7",
  "--page-fg": "#1c1a20",
  "--page-muted": "#625e69",
  "--page-accent": "#5a24f5",
  "--page-accent-fg": "#ffffff",
  "--page-line": "#dcd9d3",
  "--page-pale": "#efece6",
  "--page-lilac": "#ddd4ff",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

const STEPS = [
  {
    name: "Talk",
    row: 1,
    from: 1,
    to: 1,
    text: "One long call and a visit. You get two pages: the problem, the plan and the price.",
  },
  {
    name: "Try",
    row: 2,
    from: 2,
    to: 4,
    text: "Three directions, made roughly and quickly. We pick one together and drop the others.",
  },
  {
    name: "Make",
    row: 3,
    from: 5,
    to: 8,
    text: "Drawings, samples, files. You see it every Friday, also when it is not pretty yet.",
  },
  {
    name: "Hand over",
    row: 4,
    from: 9,
    to: 10,
    text: "Everything in a folder a stranger could use. I stay on the phone for the first run.",
  },
];

const PRICES = [
  { what: "An object, up to a working sample", price: "9,800", weeks: "in ten weeks" },
  { what: "A brand, with its packaging or shop", price: "6,500", weeks: "in ten weeks" },
  { what: "Pictures, two days with me on set", price: "1,900", weeks: "sent a week later" },
];

const CV = [
  ["2019 to now", "Own studio", "Alone, with good people for a project at a time"],
  [
    "2015 to 2019",
    "Designer at a furniture maker",
    "Chairs, mostly, and the catalogue twice a year",
  ],
  ["2013 to 2015", "Junior at a branding office", "Labels, boxes and a lot of listening"],
  ["2009 to 2013", "Product design, bachelor", "Finished with a lamp that almost worked"],
];

function Dot({ href, src, name }: { href: string; src: string; name: string }) {
  return (
    <a href={href} className={s.word}>
      {/* biome-ignore lint/performance/noImgElement: plain local webp */}
      <img src={src} alt="" width={1000} height={720} />
      {name}
    </a>
  );
}

export default function PortfolioDesignerPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <header className={s.header}>
        <a href="#top">Odalys Brandt</a>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#prices">Prices</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>
      <main>
        <section className={s.hello}>
          <h1>
            I am Odalys. I design{" "}
            <Dot href="#work-stool" src="/blocks/portfolio-designer/stool.webp" name="furniture," />{" "}
            <Dot href="#work-lamp" src="/blocks/portfolio-designer/lamp.webp" name="lamps," />{" "}
            <Dot href="#work-mugs" src="/blocks/portfolio-designer/mugs.webp" name="brands" /> and
            the{" "}
            <Dot
              href="#work-headphones"
              src="/blocks/portfolio-designer/headphones.webp"
              name="pictures"
            />{" "}
            that sell them.
          </h1>
          <div className={s.free}>
            <p>
              Free for one new project from <b>Monday 1 March 2027</b>
            </p>
            <CopyEmail />
          </div>
        </section>

        <WorkIndex />

        <section className={s.steps} aria-labelledby="steps-title">
          <h2 id="steps-title">Ten weeks, four steps</h2>
          <ol>
            {STEPS.map((step) => (
              <li
                key={step.name}
                style={
                  { "--row": step.row, "--from": step.from, "--to": step.to + 1 } as CSSProperties
                }
              >
                <p className={s.weeks}>
                  {step.from === step.to ? `Week ${step.from}` : `Weeks ${step.from} to ${step.to}`}
                </p>
                <h3>{step.name}</h3>
                <p className={s.stepText}>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.prices} id="prices" aria-labelledby="prices-title">
          <h2 id="prices-title">Prices start here</h2>
          <ul>
            {PRICES.map((p) => (
              <li key={p.what}>
                <span className={s.amount}>€{p.price}</span>
                <span className={s.what}>
                  {p.what}, {p.weeks}
                </span>
              </li>
            ))}
          </ul>
          <p className={s.pricesNote}>
            Before tax. Half when we start, half when you have the folder. Travel and samples are
            charged at what they cost me, with the receipts.
          </p>
        </section>

        <section className={s.cv} aria-labelledby="cv-title">
          <h2 id="cv-title">Before that, and since</h2>
          <dl>
            {CV.map(([years, job, line]) => (
              <div key={years}>
                <dt>{years}</dt>
                <dd>
                  <b>{job}</b>
                  {line}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={s.contact} id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">
            Tell me what you make and what is wrong with it. I answer within two days.
          </h2>
          <CopyEmail large />
        </section>
      </main>
      <footer className={s.footer}>
        <p>Odalys Brandt, Loodskade 14, Halvern</p>
        <a href="#top">Back to the first line</a>
      </footer>
    </div>
  );
}
