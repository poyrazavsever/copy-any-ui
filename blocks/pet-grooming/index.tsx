import { Onest } from "next/font/google";
import type { CSSProperties } from "react";
import { Hero } from "./hero";
import s from "./pet-grooming.module.css";
import { Planner } from "./planner";
import { COATS, clock, EXTRAS, NAILS_ONLY, SIZES } from "./prices";
import { ShopProvider } from "./shop";

const onest = Onest({ subsets: ["latin"], weight: ["400", "500", "600", "800", "900"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#10293f",
  "--sec-muted": "#48627a",
  "--sec-accent": "#d3371c",
  "--sec-accent-fg": "#ffffff",
  "--sec-water": "#c9e4f6",
  "--sec-water-deep": "#a9d1ec",
  "--sec-line": "#cfdbe5",
  "--font-display": onest.style.fontFamily,
  "--font-body": onest.style.fontFamily,
} as CSSProperties;

/* A medium curly dog, wash, trim and nails: 115 minutes, like the planner says. */
const STEPS = [
  { min: 15, name: "Hello", text: "A look at skin, ears and knots, and a chat with you." },
  { min: 25, name: "Bath", text: "Warm water, two soaps, one long rinse." },
  { min: 30, name: "Dry", text: "Towels first, then a quiet dryer on low." },
  { min: 30, name: "Trim", text: "Scissors on the face, clippers on the back." },
  { min: 10, name: "Nails", text: "A little at a time, with a break if needed." },
  { min: 5, name: "Brush", text: "Last brush, and we ring you." },
];

const QUESTIONS = [
  [
    "Can I stay with my dog?",
    "For the first quarter of an hour, yes. After that most dogs settle sooner without an audience, but the front window is open to look in.",
  ],
  [
    "What if the coat is badly matted?",
    "We ring you before we cut anything short. Brushing out knots costs £10 for every extra half hour, and we stop if it hurts.",
  ],
  [
    "My dog does not like strangers.",
    "Tell us when you book. We keep the last place of the day free of other dogs when we know about it.",
  ],
  [
    "What if I need to cancel?",
    "Ring by four the day before and there is nothing to pay. Later than that we ask for half.",
  ],
];

export default function PetGroomingPage() {
  let t = 510;
  return (
    <ShopProvider>
      <div className={s.root} style={theme}>
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Shake Twice
          </a>
          <nav aria-label="Main">
            <a href="#hours">The visit</a>
            <a href="#prices">Prices</a>
            <a href="#puppies">Puppies</a>
            <a href="#find">Find us</a>
          </nav>
          <a className={s.headerBook} href="#book">
            Book
          </a>
        </header>

        <main>
          <Hero />
          <Planner />

          <section className={s.visit} id="hours" aria-labelledby="visit-title">
            <h2 id="visit-title">Two hours, minute by minute</h2>
            <p className={s.lead}>
              A medium dog with curls, dropped off at 8:30 for a wash, a trim and nails.
            </p>
            <ol className={s.strip}>
              {STEPS.map((step) => {
                const at = t;
                t += step.min;
                return (
                  <li key={step.name} style={{ "--min": step.min } as CSSProperties}>
                    <time>{clock(at)}</time>
                    <b>{step.name}</b>
                    <p>{step.text}</p>
                  </li>
                );
              })}
            </ol>
            <p className={s.ready}>Ready at {clock(t)}</p>
          </section>

          <section className={s.prices} id="prices" aria-labelledby="prices-title">
            <div>
              <h2 id="prices-title">Prices on one page</h2>
              <p>
                Coats that take longer cost a little more:{" "}
                {COATS.filter((c) => c.price)
                  .map((c) => `${c.name.toLowerCase()} £${c.price}`)
                  .join(", ")}
                .
              </p>
              <p>
                {EXTRAS.map((x) => `${x.name} £${x.price}`).join(", ")}. Nails on their own, without
                a wash, £{NAILS_ONLY.price}.
              </p>
            </div>
            <table>
              <thead>
                <tr>
                  <th scope="col">Size</th>
                  <th scope="col">Wash</th>
                  <th scope="col">Wash and trim</th>
                </tr>
              </thead>
              <tbody>
                {SIZES.map((v) => (
                  <tr key={v.name}>
                    <th scope="row">
                      {v.name}
                      <small>{v.upTo}</small>
                    </th>
                    <td>£{v.wash}</td>
                    <td>£{v.wash + v.trim}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className={s.puppies} id="puppies" aria-labelledby="puppies-title">
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img
              src="/blocks/pet-grooming/peek-puppy.webp"
              alt="A white puppy with brown ears looking over an edge, both paws up"
              width={620}
              height={494}
              loading="lazy"
            />
            <div>
              <h2 id="puppies-title">The first visit is only for saying hello</h2>
              <p>
                From twelve weeks, once the vet says yes. Half an hour to hear the dryer, stand on
                the table and have one paw washed. Nothing gets cut. It costs £15, and we take it
                off the first real groom.
              </p>
            </div>
          </section>

          <section className={s.people} aria-labelledby="people-title">
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img
              src="/blocks/pet-grooming/s-coat.webp"
              alt="A golden curly dog with a long fringe looking into the camera"
              width={560}
              height={460}
              loading="lazy"
            />
            <div>
              <h2 id="people-title">Ask for either of us</h2>
              <dl>
                <div>
                  <dt>Solveig Aune</dt>
                  <dd>
                    Scissors, curls and anything with a beard. Grooming for eleven years. In from
                    Tuesday to Friday.
                  </dd>
                </div>
                <div>
                  <dt>Bashir Rahmani</dt>
                  <dd>
                    Big dogs, thick coats and the nervous ones. Used to run a kennel. In from
                    Wednesday to Saturday.
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          <section className={s.find} id="find" aria-labelledby="find-title">
            <div>
              <h2 id="find-title">14 Malthouse Yard, Tarnholt</h2>
              <p>
                Through the arch beside the post office. There is a place to stop right outside for
                ten minutes, and a tap with a bowl.
              </p>
              <p>
                Tuesday to Friday 8:30 to 16:30
                <br />
                Saturday 9:30 to 13:00
              </p>
              <a href="tel:01632960284">01632 960284</a>
            </div>
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img
              src="/blocks/pet-grooming/peek-shepherd.webp"
              alt="A young shepherd dog with one ear up"
              width={520}
              height={568}
              loading="lazy"
            />
          </section>

          <section className={s.questions} aria-labelledby="questions-title">
            <h2 id="questions-title">Before you come</h2>
            <div>
              {QUESTIONS.map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <p>Shake Twice, dog grooming in Tarnholt</p>
          <a href="#book">Book a visit</a>
        </footer>
      </div>
    </ShopProvider>
  );
}
