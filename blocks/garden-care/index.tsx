import { Hepta_Slab, Work_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { BulbArt, CompostArt, Hat, LogArt, SackArt, VanArt } from "./art";
import s from "./garden-care.module.css";
import { Header, Hero } from "./hero";
import { Once, Planting, Share, Visit } from "./sections";
import { GardenProvider } from "./store";

const display = Hepta_Slab({ subsets: ["latin"], weight: ["600"] });
const body = Work_Sans({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#143d29",
  "--sec-muted": "#4a6554",
  "--sec-accent": "#d42a17",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-deep": "#b32010",
  "--sec-lawn": "#a6d35c",
  "--sec-hedge": "#14472f",
  "--sec-hedge-fg": "#ffffff",
  "--sec-leaf": "#2f7d46",
  "--sec-mist": "#eff7e3",
  "--sec-line": "#c9dabb",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function GardenCarePage() {
  return (
    <GardenProvider>
      <div className={s.root} style={theme} id="top">
        <Header />
        <main>
          <Hero />
          <Once />
          <Share />

          <section className={s.waste} aria-labelledby="waste-title">
            <h2 id="waste-title">Nothing green goes in the bin</h2>
            <ul>
              <li>
                <CompostArt />
                <h3>Your compost, free</h3>
                <p>
                  Grass and leaves stay and turn into next year's mulch. No bay? We build one, £85.
                </p>
              </li>
              <li>
                <SackArt />
                <h3>Our sacks, £6 each</h3>
                <p>We take them to the council compost site the same day.</p>
              </li>
              <li>
                <LogArt />
                <h3>Logs, free</h3>
                <p>Stacked in a shady corner. Beetles and hedgehogs move in.</p>
              </li>
            </ul>
          </section>

          <section className={s.planting} id="planting" aria-labelledby="planting-title">
            <div className={s.plantHead}>
              <h2 id="planting-title">Plant in autumn, forget it, look in April</h2>
              <p>
                The soil is still warm and the rain does the watering. Order by 10 October and
                planting is in the price. Anything that does not come up, we plant again.
              </p>
            </div>
            <BulbArt />
            <div className={s.soil}>
              <Planting />
              <p>Crocus go 10 cm down, daffodils 15, tulips 20.</p>
            </div>
          </section>

          <section className={s.team} id="team" aria-labelledby="team-title">
            <div>
              <h2 id="team-title">Three hats, one van</h2>
              <ul>
                <li>
                  <Hat kind="straw" />
                  <div>
                    <h3>Ragnhild Astley</h3>
                    <p>Started the round in 2014. Hedges, and the straight lines.</p>
                  </div>
                </li>
                <li>
                  <Hat kind="cap" />
                  <div>
                    <h3>Emeka Lindqvist</h3>
                    <p>Lawns and machines. Knows your mower's problem by ear.</p>
                  </div>
                </li>
                <li>
                  <Hat kind="wool" />
                  <div>
                    <h3>Suda Pellow</h3>
                    <p>Beds, bulbs and fruit trees. Cold hands, warm hat.</p>
                  </div>
                </li>
              </ul>
            </div>
            <VanArt />
          </section>

          <Visit />
        </main>
        <footer className={s.footer}>
          <p className={s.brand}>Tuesday, hedge</p>
          <p>Old Pump Yard, Thistle Row, Nether Ottering</p>
          <p>We drive up to 8 miles from the yard, Monday to Thursday.</p>
          <a href="mailto:hello@tuesdayhedge.example">hello@tuesdayhedge.example</a>
        </footer>
      </div>
    </GardenProvider>
  );
}
