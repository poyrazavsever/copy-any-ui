import { Inter_Tight, Newsreader } from "next/font/google";
import s from "./about-giant.module.css";
import { Giant } from "./giant";
import { Thread } from "./thread";

const sans = Inter_Tight({ subsets: ["latin"], variable: "--font-giant-sans" });
const serif = Newsreader({ subsets: ["latin"], style: "italic", variable: "--font-giant-serif" });

const steps = [
  {
    name: "walk",
    text: "We visit the place at the hour of the event, without lamps, and write down what the dark already does well.",
  },
  {
    name: "draw",
    text: "One idea on one sheet of paper. If it needs a second sheet, we start again.",
  },
  {
    name: "build",
    text: "Everything is made and tested in our own hall in Marvila, so nobody meets a surprise on the day.",
  },
  {
    name: "leave",
    text: "We take it down the same night. In the morning the square is only a square again.",
  },
];

export default function AboutGiantPage() {
  return (
    <div className={`${s.root} ${sans.variable} ${serif.variable}`}>
      <header className={s.nav}>
        <a href="#top" className={s.brand}>
          dusk union
        </a>
        <nav aria-label="Main">
          <a href="#top" aria-current="page">
            about us
          </a>
          <a href="#evenings">evenings</a>
          <a href="#hall">the hall</a>
        </nav>
        <a href="#write" className={s.write}>
          write to us
        </a>
      </header>

      <main id="top">
        <Giant />

        <section className={s.say} aria-labelledby="say-title">
          <p className={s.place}>
            Lisbon, and anywhere
            <br />
            with a socket
          </p>
          <span className={s.drop} aria-hidden="true" />
          <h2 id="say-title">
            we are nine people who plan evenings, build light and carry our own cables.
          </h2>
          <div className={s.stairs}>
            <p>
              Two of us draw, three weld and wire, one cooks. The rest keep the calendar, the vans
              and the neighbours happy.
            </p>
            <p>
              We take on six evenings a year. That is few enough for all nine of us to be there when
              the lamps go on.
            </p>
          </div>
        </section>

        <Thread steps={steps} />

        <section id="write" className={s.close} aria-labelledby="close-title">
          {/* biome-ignore lint/performance/noImgElement: static block */}
          <img
            src="/blocks/about-giant/hoops.webp"
            width={640}
            height={820}
            alt="Four hoops of white and blue light standing over dark water"
          />
          <h2 id="close-title">
            <span>come by</span> <span>after dark</span>
          </h2>
          <div className={s.contact}>
            <p>
              Rua do Farol 12
              <br />
              Marvila, Lisbon
            </p>
            <a href="mailto:hello@duskunion.example">hello@duskunion.example</a>
          </div>
        </section>
      </main>
    </div>
  );
}
