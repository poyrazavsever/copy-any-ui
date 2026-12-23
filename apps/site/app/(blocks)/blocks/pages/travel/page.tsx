import { ArrowRight } from "lucide-react";
import { Figtree, Marcellus } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { Day } from "./day";
import { Hero } from "./hero";
import { Journeys } from "./journeys";
import { Plan } from "./plan";
import { PlanProvider } from "./plan-context";
import s from "./travel.module.css";

const body = Figtree({ subsets: ["latin"], weight: ["400", "500"] });
const flare = Marcellus({ subsets: ["latin"], weight: "400" });

export const metadata = blockMetadata("pages", "travel");

const theme = {
  "--page-bg": "#f8f3ea",
  "--page-fg": "#1d2423",
  "--page-muted": "#5c625d",
  "--page-accent": "#9c4527",
  "--page-accent-fg": "#fff8ef",
  "--page-moss": "#5c6540",
  "--page-line": "#d9d1c3",
  "--page-card": "#fdfaf4",
  "--page-dark": "#1c2625",
  "--page-dark-fg": "#f7f0e4",
  "--page-dark-muted": "#b7bdb4",
  "--page-sky": "#2b4254",
  "--font-display": body.style.fontFamily,
  "--font-body": body.style.fontFamily,
  "--font-flare": flare.style.fontFamily,
} as CSSProperties;

export default function TravelPage() {
  return (
    <div className={s.root} style={theme}>
      <PlanProvider>
        <main>
          <Hero />
          <Journeys />

          <section className={s.guides} id="guides" aria-labelledby="guides-title">
            <div>
              <h2 id="guides-title">
                Eight seats,
                <br />
                one good driver
              </h2>
              <ul>
                <li>The guide drives. You look out of the window.</li>
                <li>No more than ninety miles in a day.</li>
                <li>Beds, breakfasts and diesel are in the price.</li>
              </ul>
              <a className={s.button} href="#plan">
                Plan a trip
                <ArrowRight aria-hidden />
              </a>
            </div>
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img
              src="/pages/travel/wadi.webp"
              alt="A wind-carved outcrop on pink sand with mesas behind"
              width={1300}
              height={860}
              loading="lazy"
            />
          </section>

          <Day />
          <Plan />
        </main>

        <footer className={s.footer}>
          <p className={s.footName}>Lonnen</p>
          <p>
            A lonnen is a green lane between two walls.
            <br />
            We have been driving them since 2011.
          </p>
          <p>
            The Old Garage, Station Road
            <br />
            Kendal LA9 6BT
          </p>
          <p>
            <a href="tel:+441539555014">01539 555 014</a>
            <br />
            <a href="mailto:hello@lonnen.example">hello@lonnen.example</a>
          </p>
        </footer>
      </PlanProvider>
    </div>
  );
}
