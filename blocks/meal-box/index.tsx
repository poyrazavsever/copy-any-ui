import { Outfit } from "next/font/google";
import type { CSSProperties } from "react";
import { Filler, PriceTable } from "./filler";
import s from "./meal-box.module.css";
import { Pause } from "./pause";

const outfit = Outfit({ subsets: ["latin"], weight: ["400", "500", "700", "800"] });

const theme = {
  "--page-bg": "#ffffff",
  "--page-mint": "#dcf3e6",
  "--page-mint-deep": "#bfe5d0",
  "--page-fg": "#34132f",
  "--page-muted": "#6c4f67",
  "--page-line": "#e2d8e0",
  "--page-accent": "#cd2a17",
  "--page-accent-fg": "#ffffff",
  "--page-box": "#34132f",
  "--page-box-soft": "#512849",
  "--page-box-muted": "#d6c1d1",
  "--page-shade": "rgba(60, 5, 10, 0.42)",
  "--font-display": outfit.style.fontFamily,
  "--font-body": outfit.style.fontFamily,
} as CSSProperties;

const week = [
  { day: "Wednesday", text: "Choose your dishes until eight in the evening." },
  { day: "Friday", text: "We buy for the boxes that were ordered, and nothing more." },
  { day: "Saturday", text: "Washing, cutting, sauces. The slow parts are done for you." },
  { day: "Sunday", text: "At your door between ten and two, packed in ice." },
  { day: "Monday", text: "Fifteen minutes, one pan. Eat the fish first." },
];

const questions = [
  {
    q: "How long does it keep?",
    a: "Fish and clams until Tuesday, everything else until Friday. The date is on every bag.",
  },
  {
    q: "What do I need at home?",
    a: "A pan, a pot, a knife, oil and salt. All the rest is in the box, already weighed.",
  },
  {
    q: "I have an allergy. Is it safe for me?",
    a: "Everything is cut in one kitchen where we use nuts, milk, wheat, egg and fish. If traces are a problem for you, please do not order.",
  },
  {
    q: "What about the packaging?",
    a: "Put the box and the ice bags back outside on Sunday. The driver takes them, and we use them again.",
  },
];

export default function MealBoxPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <header className={s.header}>
        <a className={s.brand} href="#top">
          fridgeful
        </a>
        <nav aria-label="Main">
          <a href="#week">How it works</a>
          <a href="#prices">Prices</a>
          <a href="#stop">Pause or stop</a>
        </nav>
      </header>

      <main>
        <section className={s.hero}>
          <div className={s.heroPlates}>
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img src="/blocks/meal-box/saffron.webp" alt="" width={1000} height={1000} />
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img
              src="/blocks/meal-box/salmon.webp"
              alt="A white plate with herb salmon, quinoa and roasted broccoli"
              width={1000}
              height={1000}
            />
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img
              src="/blocks/meal-box/clams.webp"
              alt="A blue bowl of pasta ribbons with clams"
              width={1000}
              height={1000}
            />
          </div>
          <div className={s.heroText}>
            <h1>
              Dinner <br />
              is in the <br />
              fridge
            </h1>
            <p>
              Three to five dinners for the week, washed, cut and weighed. At your door on Sunday,
              on the table in 25 minutes or less.
            </p>
            <a href="#box">Fill a box</a>
          </div>
        </section>

        <Filler />

        <section className={s.week} id="week" aria-labelledby="week-title">
          <h2 id="week-title">Order on Wednesday, cook on Monday</h2>
          <ol>
            {week.map((d) => (
              <li key={d.day}>
                <h3>{d.day}</h3>
                <p>{d.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.prices} id="prices" aria-labelledby="prices-title">
          <div>
            <h2 id="prices-title">More plates, smaller price</h2>
            <p>
              For one portion. Delivery is £3.50 a box, however full it is. Salmon costs £1.50 more
              a portion, clams £2.
            </p>
          </div>
          <PriceTable />
        </section>

        <section className={s.stop} id="stop" aria-labelledby="stop-title">
          <h2 id="stop-title">Away for a week? Tap it off</h2>
          <Pause />
          <p>
            Until Wednesday evening you can skip any Sunday. To stop for good, press Stop in your
            account. Nobody will call to ask why.
          </p>
        </section>

        <section className={s.questions} aria-labelledby="questions-title">
          <h2 id="questions-title">Still hungry for answers</h2>
          <div>
            {questions.map((x, i) => (
              <details key={x.q} open={i === 0}>
                <summary>{x.q}</summary>
                <p>{x.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <div>
          <p>Fridgeful, Unit 5, Copperfield Works, Leicester</p>
          <a href="mailto:kitchen@fridgeful.example">kitchen@fridgeful.example</a>
          <a href="tel:+441632960592">01632 960592</a>
        </div>
        {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
        <img src="/blocks/meal-box/cod.webp" alt="" width={1000} height={1000} loading="lazy" />
      </footer>
    </div>
  );
}
