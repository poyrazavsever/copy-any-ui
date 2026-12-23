import type { Metadata } from "next";
import { Chango, Nunito } from "next/font/google";
import { Evening } from "./evening";
import s from "./furniture.module.css";
import { Hero } from "./hero";
import { Rooms } from "./rooms";
import { Shop } from "./shop";
import { Visit } from "./visit";

// Every chair and room is our own render (a small SDF path tracer); no stock photos.

export const metadata: Metadata = { title: "Plump · Landing pages" };

const display = Chango({ subsets: ["latin"], weight: "400", variable: "--font-plump-display" });
const body = Nunito({ subsets: ["latin"], variable: "--font-plump-body" });

export default function FurniturePage() {
  return (
    <div className={`${s.root} ${display.variable} ${body.variable}`}>
      <Shop>
        <main>
          <Hero />
          <section id="catalogue" className={s.cream} aria-labelledby="catalogue-title">
            <div className={s.wrap}>
              <div className={s.intro}>
                <h2 id="catalogue-title">
                  Made for the way
                  <br />
                  you really sit
                </h2>
                <p>
                  Sideways, legs over the arm, asleep by nine. We build every piece in a small
                  workshop in Porto, around three layers of foam and one of feather, so it gives
                  where you lean and comes back by morning.
                </p>
                {/* biome-ignore lint/performance/noImgElement: static local webp at display size */}
                <img
                  className={s.banner}
                  src="/pages/furniture/banner.webp"
                  alt="Long curved oat sofa with rust cushions"
                  width={1200}
                  height={270}
                  loading="lazy"
                />
                <p className={s.caption}>Curva, four seats, in oat linen. Ready in five weeks.</p>
                <h2 className={s.second}>
                  Pick a room,
                  <br />
                  get comfortable
                </h2>
              </div>
              <Rooms />
            </div>
          </section>
          <Evening />
          <Visit />
        </main>
      </Shop>
    </div>
  );
}
