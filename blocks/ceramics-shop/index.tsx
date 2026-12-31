import { Albert_Sans, Young_Serif } from "next/font/google";
import type { CSSProperties } from "react";
import { BagButton, BagProvider } from "./bag";
import s from "./ceramics-shop.module.css";
import { KilnForm, Shelf, Sizes } from "./shelf";

const display = Young_Serif({ subsets: ["latin"], weight: "400" });
const body = Albert_Sans({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#f7f9fb",
  "--page-wall": "#c4d0dd",
  "--page-front": "#dfe6ed",
  "--page-fg": "#18264a",
  "--page-muted": "#4a5876",
  "--page-line": "#cdd6e0",
  "--page-accent": "#1c3fb4",
  "--page-accent-fg": "#ffffff",
  "--page-accent-muted": "#c9d5ff",
  "--page-ochre": "#e0a03a",
  "--page-ochre-light": "#ffc766",
  "--page-shade": "rgba(24, 38, 74, 0.42)",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const kiln = [
  { name: "Dot, small", what: "Jugs of 0.8 litres", count: 10, price: "£42" },
  { name: "Heron", what: "Three blue, one white", count: 4, price: "£96" },
  { name: "Pair", what: "Green on ochre", count: 12, price: "£38" },
  { name: "Harvest", what: "With a lid this time", count: 5, price: "£98" },
];

const care = [
  { what: "Dishwasher", cups: "Yes", jugs: "Better by hand", vases: "No" },
  { what: "Microwave", cups: "Yes", jugs: "Yes, not Harvest", vases: "No" },
  { what: "Oven", cups: "No", jugs: "No", vases: "No" },
  { what: "Frost", cups: "Indoors", jugs: "Indoors", vases: "Empty it first" },
];

export default function CeramicsShopPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <BagProvider>
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Oxbow Kiln
          </a>
          <nav aria-label="Page">
            <a href="#kiln">Next opening</a>
            <a href="#care">Care</a>
            <a href="#visit">Visit</a>
          </nav>
          <BagButton />
        </header>

        <main>
          <Shelf />

          <section className={s.kiln} id="kiln" aria-labelledby="kiln-title">
            <div className={s.kilnTop}>
              <h2 id="kiln-title">We open the kiln on Saturday 19 June</h2>
              <KilnForm />
            </div>
            <div className={s.curve}>
              <svg viewBox="0 0 1200 260" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 252C120 246 250 40 400 16C470 8 480 20 520 60C640 180 860 226 1200 236" />
              </svg>
              <ol>
                <li>
                  <b>Thursday</b>
                  1,240 °C by the evening. Then we switch it off.
                </li>
                <li>
                  <b>Friday</b>
                  It cools, and nobody is allowed to look.
                </li>
                <li>
                  <b>Saturday, 11.00</b>
                  Under 100 °C. The door opens, pots still warm.
                </li>
              </ol>
            </div>
            <ul className={s.inside}>
              {kiln.map((k) => (
                <li key={k.name}>
                  <b>{k.name}</b>
                  <span>{k.what}</span>
                  <span>{k.count} in the kiln</span>
                  <span>{k.price}</span>
                </li>
              ))}
            </ul>
          </section>

          <Sizes />

          <section className={s.care} id="care" aria-labelledby="care-title">
            <h2 id="care-title">Use them. That is what they are for.</h2>
            <table>
              <thead>
                <tr>
                  <th scope="col">
                    <span className={s.hidden}>Place</span>
                  </th>
                  <th scope="col">Cups</th>
                  <th scope="col">Jugs</th>
                  <th scope="col">Vases</th>
                </tr>
              </thead>
              <tbody>
                {care.map((c) => (
                  <tr key={c.what}>
                    <th scope="row">{c.what}</th>
                    <td>{c.cups}</td>
                    <td>{c.jugs}</td>
                    <td>{c.vases}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className={s.repair} aria-labelledby="repair-title">
            <h2 id="repair-title">Broke one? Keep the pieces.</h2>
            <div>
              <p>
                Put them in a box and bring it by. We glue a clean break for £15, and a handle for
                £10. It will hold flowers again. For soup we make you a new one at half price.
              </p>
              <a href="mailto:mend@oxbowkiln.example">Send us a photo first</a>
            </div>
          </section>

          <section className={s.visit} id="visit" aria-labelledby="visit-title">
            {/* biome-ignore lint/performance/noImgElement: plain local webp */}
            <img
              src="/blocks/ceramics-shop/tide.webp"
              alt="A wide grey jar with an open mouth, sand coloured at the foot"
              width={567}
              height={708}
              loading="lazy"
            />
            <div>
              <h2 id="visit-title">The door is the blue one</h2>
              <dl>
                <div>
                  <dt>Thursday and Friday</dt>
                  <dd>10.00 to 16.00</dd>
                </div>
                <div>
                  <dt>Saturday</dt>
                  <dd>11.00 to 17.00</dd>
                </div>
                <div>
                  <dt>Sunday to Wednesday</dt>
                  <dd>Hands in clay, door shut</dd>
                </div>
              </dl>
              <address>
                Oxbow Kiln, 4 Reedmace Lane, Hereford
                <br />
                <a href="tel:+441632960673">01632 960673</a>
                <a href="mailto:shop@oxbowkiln.example">shop@oxbowkiln.example</a>
              </address>
            </div>
          </section>
        </main>
      </BagProvider>
    </div>
  );
}
