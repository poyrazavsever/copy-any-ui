import { Bagel_Fat_One, Karla } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./iced-coffee-bar.module.css";
import { Mixer } from "./mixer";
import { Stamps } from "./stamps";

const display = Bagel_Fat_One({ subsets: ["latin"], weight: "400" });
const body = Karla({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#fbd3dc",
  "--page-soft": "#fdeaee",
  "--page-deep": "#f4b3c1",
  "--page-fg": "#381810",
  "--page-muted": "#6f463d",
  "--page-accent": "#c4122f",
  "--page-accent-fg": "#fff1f3",
  "--drink-coffee": "#260c06",
  "--drink-amber": "#93431a",
  "--drink-whole": "#f3dcc0",
  "--drink-oat": "#e6c69c",
  "--drink-coconut": "#fbf0e4",
  "--drink-cherry": "#b80d2b",
  "--drink-vanilla": "#ecc262",
  "--drink-caramel": "#c06c1c",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const menu = [
  ["Black", "£3.20", "£2.80"],
  ["With milk", "£3.60", "£3.20"],
  ["Cherry and milk", "£4.10", "£3.70"],
  ["Coffee and tonic", "£3.90", ""],
  ["Chocolate", "£3.80", "£3.60"],
];

export default function IcedCoffeeBarPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Clinkety
        </a>
        <nav aria-label="Main">
          <a href="#menu">Menu</a>
          <a href="#window">The window</a>
          <a href="#find">Find us</a>
        </nav>
      </header>

      <main>
        <section className={s.hero}>
          <h1>
            <span className={s.word}>Cold</span> <span className={s.since}>since eight</span>
          </h1>
          <div className={s.cup}>
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img
              src="/blocks/iced-coffee-bar/cup.webp"
              alt="Iced coffee in a clear cup, milk clouding down through it"
              width={771}
              height={1000}
            />
          </div>
          <div className={s.lead}>
            <p>
              Iced coffee from a window on Gantry Street. Tell us how, tell us when, pick it up.
            </p>
            <a className={s.button} href="#mix">
              Mix your cup
            </a>
          </div>
          <p className={s.from}>
            <strong>£3.20</strong>
            for a small black one
          </p>
        </section>

        <Mixer />

        <section className={s.menu} id="menu" aria-labelledby="menu-title">
          <div>
            <h2 id="menu-title">The whole menu</h2>
            <table>
              <thead>
                <tr>
                  <th scope="col">Small cup</th>
                  <th scope="col">Cold</th>
                  <th scope="col">Hot</th>
                </tr>
              </thead>
              <tbody>
                {menu.map(([what, cold, hot]) => (
                  <tr key={what}>
                    <th scope="row">{what}</th>
                    <td>{cold}</td>
                    <td>{hot || <span>only cold</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>A large cup is 80p more. Oat milk costs the same as whole milk.</p>
          </div>
          {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
          <img
            src="/blocks/iced-coffee-bar/latte.webp"
            alt="A hot coffee with a milk leaf in a red cup, on a wooden counter"
            width={1000}
            height={840}
          />
        </section>

        <section className={s.window} id="window" aria-labelledby="window-title">
          {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
          <img
            src="/blocks/iced-coffee-bar/bar.webp"
            alt="The bar inside: a row of wooden stools along a tiled counter"
            width={1300}
            height={880}
          />
          <div>
            <h2 id="window-title">Orders at the window, stools inside</h2>
            <dl>
              <div>
                <dt>Monday to Friday</dt>
                <dd>8.00 to 17.00</dd>
              </div>
              <div>
                <dt>Saturday</dt>
                <dd>8.00 to 15.00</dd>
              </div>
              <div>
                <dt>Sunday</dt>
                <dd>We sleep</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className={s.beans} aria-labelledby="beans-title">
          <h2 id="beans-title">Beans of the month: Guji, Ethiopia</h2>
          {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
          <img
            src="/blocks/iced-coffee-bar/beans.webp"
            alt="Six roasted coffee beans in a row"
            width={1080}
            height={180}
          />
          <div>
            <p>
              Washed, roasted light, brewed cold for sixteen hours. We taste peach and black tea.
              Tell us if you taste something else.
            </p>
            <p>
              <strong>£11.00</strong>a bag of 250 g, ground if you ask
            </p>
          </div>
        </section>

        <section className={s.loyal} aria-labelledby="loyal-title">
          <h2 id="loyal-title">The tenth cup is free</h2>
          <Stamps />
        </section>

        <section className={s.find} id="find" aria-labelledby="find-title">
          {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
          <img
            src="/blocks/iced-coffee-bar/tray.webp"
            alt="Three croissants and their crumbs"
            width={900}
            height={700}
          />
          <div>
            <h2 id="find-title">3 Gantry Street, Folkestone</h2>
            <p>
              Up the steps from the harbour, first left, look for the queue. Croissants are £2.60
              and usually gone by ten.
            </p>
            <p>
              <a href="tel:+441632960152">01632 960152</a>
              <a href="mailto:hello@clinkety.example">hello@clinkety.example</a>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
