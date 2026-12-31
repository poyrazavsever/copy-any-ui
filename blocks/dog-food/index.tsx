import { Plus } from "lucide-react";
import { Golos_Text } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dog-food.module.css";
import { Guide } from "./guide";
import { Kinds } from "./kinds";
import { Order } from "./order";
import { Kennel } from "./store";
import { Switch } from "./switch";

const face = Golos_Text({ subsets: ["latin"], weight: ["400", "600", "900"] });

const theme = {
  "--page-bg": "#66cf4e",
  "--page-fg": "#131f52",
  "--page-muted": "#47517a",
  "--page-accent": "#1c39c8",
  "--page-accent-fg": "#ffffff",
  "--page-sheet": "#ffffff",
  "--page-cobalt": "#1c39c8",
  "--page-pink": "#ffb0a8",
  "--page-pink-light": "#ffe0dc",
  "--page-line": "#c3c9e2",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

const QUESTIONS = [
  [
    "Can I give less if my dog looks round?",
    "Yes, a little at a time, and weigh every two weeks. If the weight does not move after a month, let a vet have a look.",
  ],
  [
    "Is there grain in it?",
    "There is: barley, oats or rice, depending on the bag. If your dog cannot have one of them, another bag may do. Your vet can help you find out which.",
  ],
  [
    "How long does a bag keep?",
    "Six weeks once open, folded shut and dry. The best-before date is printed on the back.",
  ],
  [
    "What if my dog will not eat it?",
    "Dogs can be like that. Write to us within 30 days, give the rest to a shelter near you, and we pay the first bag back.",
  ],
];

export default function DogFoodPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <Kennel>
        <div className={s.hero}>
          <header className={s.header}>
            <a href="#top" className={s.brand}>
              Wagstow
            </a>
            <nav aria-label="Main">
              <a href="#bowl">The bowl</a>
              <a href="#kinds">Three kinds</a>
              <a href="#order">Delivery</a>
            </nav>
          </header>
          <section className={s.first} aria-labelledby="hero-title">
            <h1 id="hero-title">
              What is <br />
              in the bowl?
            </h1>
            <div className={s.intro}>
              <p>
                Dry food with seven things in it, weighed for your dog and sent before the last
                scoop.
              </p>
              <a href="#bowl" className={s.button}>
                Fill the bowl
              </a>
            </div>
            {/* biome-ignore lint/performance/noImgElement: plain local webp */}
            <img
              src="/blocks/dog-food/running.webp"
              alt="A corgi and a small long-haired terrier running side by side"
              width={1500}
              height={758}
            />
          </section>
        </div>
        <main>
          <Guide />
          <Kinds />
          <Switch />
          <Order />
          <section className={s.questions} aria-labelledby="questions-title">
            <div>
              <h2 id="questions-title">Good questions</h2>
              {/* biome-ignore lint/performance/noImgElement: plain local webp */}
              <img
                src="/blocks/dog-food/puppy.webp"
                alt="White puppy with brown ears looking over an edge"
                width={620}
                height={494}
                loading="lazy"
              />
            </div>
            <div className={s.answers}>
              {QUESTIONS.map(([q, a]) => (
                <details key={q}>
                  <summary>
                    {q}
                    <Plus size={26} strokeWidth={2.5} aria-hidden="true" />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </section>
        </main>
        <footer className={s.footer}>
          <p className={s.brand}>Wagstow</p>
          <p>The Old Granary, Fennick Lane, Ambersett</p>
          <p className={s.contact}>
            <a href="mailto:woof@wagstow.example">woof@wagstow.example</a>
            <a href="tel:+441632960231">01632 960231</a>
          </p>
        </footer>
      </Kennel>
    </div>
  );
}
