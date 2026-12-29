import { Plus } from "lucide-react";
import { Baloo_Bhaijaan_2, Nunito_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Silhouette } from "./animals";
import { ANIMALS, PHONE, SHELTER_PHONE } from "./data";
import { Food } from "./food";
import { Hero } from "./hero";
import { NeedsList } from "./list";
import s from "./pet-shop.module.css";
import { BasketBar, BasketButton, ShopProvider } from "./shop";
import { Clipping, Week } from "./visit";

const display = Baloo_Bhaijaan_2({ subsets: ["latin"], weight: ["700", "800"] });
const body = Nunito_Sans({ subsets: ["latin"], weight: ["400", "600", "700"] });

const theme = {
  "--sec-bg": "#ff8b1f",
  "--sec-fg": "#073b42",
  "--sec-muted": "#41666b",
  "--sec-accent": "#ff8b1f",
  "--sec-accent-fg": "#073b42",
  "--sec-sheet": "#ffffff",
  "--sec-line": "#c5d5d6",
  "--sec-tone": "#1d626a",
  "--sec-on-ink": "#ffffff",
  "--sec-soft-on-ink": "#b9d2d4",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const NOTICES = [
  {
    name: "Gravy",
    who: "Dog, seven years old",
    text: "Walks nicely, snores loudly. Would like a sofa he is allowed on, in a home without small children.",
  },
  {
    name: "Duchess",
    who: "Cat, four years old",
    text: "Slow to say hello, then never leaves your lap. She wants to be the only cat, and a garden.",
  },
  {
    name: "Radish",
    who: "Rabbit, two years old",
    text: "Lost his partner in spring. He is looking for a home where another rabbit is already waiting.",
  },
];

export default function PetShopPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <ShopProvider>
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Hay & Gravel
          </a>
          <nav aria-label="Main">
            <a href="#list">The list</a>
            <a href="#food">Food</a>
            <a href="#rehoming">Rehoming</a>
            <a href="#visit">Visit</a>
          </nav>
          <BasketButton />
        </header>

        <main>
          <Hero />
          <NeedsList />
          <Food />

          <section className={s.rehoming} id="rehoming" aria-labelledby="rehoming-title">
            <div className={s.rehomingHead}>
              <h2 id="rehoming-title">Looking for a home</h2>
              <p>
                We sell no puppies, and no other animals either. This board belongs to Fallowgate
                Animal Shelter, two miles up the road. Open a name to read more.
              </p>
            </div>
            <div className={s.board3}>
              {NOTICES.map(({ name, who, text }) => (
                <details key={name}>
                  <summary>
                    <span>{name}</span>
                    <Plus size={36} aria-hidden="true" />
                  </summary>
                  <div>
                    <p>
                      <b>{who}</b>
                      <br />
                      {text}
                    </p>
                    <p>
                      Visits on Saturdays and Sundays, 11:00 to 15:00.
                      <br />
                      Ring the shelter first: <a href="tel:+441632960793">{SHELTER_PHONE}</a>
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </section>

          <section className={s.visit} id="visit" aria-labelledby="visit-title">
            <h2 id="visit-title">Come by, bring questions</h2>
            <div className={s.visitGrid}>
              <div>
                <Week />
                <div className={s.advice}>
                  <h3>Advice hour</h3>
                  <p>
                    Thursdays, 16:00 to 17:00. Free, no booking, no need to buy anything. Bring a
                    photo of the cage, the tank or the garden. We know animals, but we are not vets.
                  </p>
                </div>
                <div className={s.advice}>
                  <h3>Returns</h3>
                  <p>
                    Unopened things come back within 60 days with the receipt. If your animal
                    refuses a new food, bring the open bag within 14 days: you get your money back
                    and the shelter gets the rest.
                  </p>
                </div>
              </div>
              <Clipping />
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <div className={s.parade} aria-hidden="true">
            {ANIMALS.map(({ id }) => (
              <Silhouette key={id} id={id} />
            ))}
          </div>
          <div className={s.footRow}>
            <p>Hay & Gravel, 31 Clover Yard, Thistlemoor</p>
            <p>
              <a href="tel:+441632960792">{PHONE}</a>
              <a href="mailto:hello@hayandgravel.example">hello@hayandgravel.example</a>
            </p>
          </div>
        </footer>
        <BasketBar />
      </ShopProvider>
    </div>
  );
}
