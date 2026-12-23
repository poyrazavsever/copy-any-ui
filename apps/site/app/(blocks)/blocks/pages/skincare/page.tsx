import type { Metadata } from "next";
import { Elsie, Raleway } from "next/font/google";
import { Bag } from "./bag";
import { Cream } from "./cream";
import { Jar } from "./jar";
import { Routine } from "./routine";
import s from "./skincare.module.css";

// Jars and bottles are our own renders (a small SDF path tracer); the hero cream is a live WebGL surface.

export const metadata: Metadata = { title: "Largo · Landing pages" };

const display = Elsie({ subsets: ["latin"], weight: "400", variable: "--font-largo-display" });
const body = Raleway({ subsets: ["latin"], variable: "--font-largo-body" });

export default function SkincarePage() {
  return (
    <div className={`${s.root} ${display.variable} ${body.variable}`}>
      <Bag>
        <main>
          <section id="top" className={s.hero}>
            <Cream />
            <h1 className={s.giant}>largo</h1>
          </section>

          <section id="cream" className={`${s.wrap} ${s.open}`} aria-labelledby="open-title">
            <div>
              <h2 id="open-title">
                Skincare that
                <br />
                takes its time
              </h2>
              <p>
                In music, largo means slow and broad. It is also how our night cream is made: shea,
                squalane and oat milk, stirred for eleven hours at low heat in a kitchen in Trieste.
              </p>
              <p>Seven ingredients. You can read all of them without glasses.</p>
              <a href="#routine" className={s.pill}>
                Build a routine
              </a>
            </div>
            <Jar />
          </section>

          <section id="leaf" className={`${s.wrap} ${s.leaf}`} aria-labelledby="leaf-title">
            {/* biome-ignore lint/performance/noImgElement: static local webp at display size */}
            <img
              src="/pages/skincare/mist.webp"
              alt="Small amber mist bottle on stacked stone in a shaft of sun"
              width={760}
              height={1030}
              loading="lazy"
            />
            {/* biome-ignore lint/performance/noImgElement: static local webp at display size */}
            <img
              src="/pages/skincare/pump.webp"
              alt="Amber pump bottle of milk cleanser on stone beside an olive twig"
              width={760}
              height={1030}
              loading="lazy"
            />
            <div>
              <h2 id="leaf-title">
                Pressed from
                <br />
                the leaf up
              </h2>
              <p>
                Our olive leaves come from forty trees on the Karst, picked in February when the
                grower prunes them anyway.
              </p>
              <p>What we do not use goes back under the trees.</p>
              {/* biome-ignore lint/performance/noImgElement: static local webp at display size */}
              <img
                src="/pages/skincare/tube.webp"
                alt="Olive green tube of clay mask"
                width={760}
                height={370}
                loading="lazy"
              />
            </div>
          </section>

          <section id="refill" className={`${s.wrap} ${s.slow}`} aria-labelledby="slow-title">
            <div className={s.slowText}>
              <h2 id="slow-title">
                One bottle,
                <br />
                years of refills
              </h2>
              <p>Amber glass for the shelf, a paper pouch for the post.</p>
            </div>
            <p className={s.word} aria-hidden="true">
              slow
            </p>
            {/* biome-ignore lint/performance/noImgElement: static local webp at display size */}
            <img
              className={s.matte}
              src="/pages/skincare/matte.webp"
              alt="Three matte pump bottles in cream, blush and olive"
              width={1080}
              height={560}
              loading="lazy"
            />
            {/* biome-ignore lint/performance/noImgElement: static local webp at display size */}
            <img
              className={s.amber}
              src="/pages/skincare/amber.webp"
              alt="Four amber pump bottles in a row"
              width={1080}
              height={600}
              loading="lazy"
            />
            <div className={s.slowMore}>
              <p>
                Keep the glass. A refill pouch costs a third less than the bottle and fits through a
                letterbox. Post the empty pouch back in the same envelope and we make the next one
                from it.
              </p>
              <a href="#routine" className={`${s.pill} ${s.line}`}>
                Choose your bottles
              </a>
            </div>
          </section>

          <Routine />
        </main>
      </Bag>
    </div>
  );
}
