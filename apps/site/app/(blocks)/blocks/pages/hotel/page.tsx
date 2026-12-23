import { Bellefair, Hanken_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { Desk } from "./desk";
import { Finder } from "./finder";
import s from "./hotel.module.css";
import { House } from "./house";
import { Nav } from "./nav";
import { Rooms } from "./rooms";
import { StayProvider } from "./stay";
import { Thread } from "./thread";

// Photos: Unsplash (Unsplash licence), graded together towards olive:
// stair 1526573059328-179b147e1b42, hall 1583769925968-19a0ccef4158,
// lounge 1758931156918-b1671900a864, bar 1775324537644-ec90f40d7d35,
// bath 1671497601148-bc2375e45a74, bed 1710388663701-8c4aad200795,
// chair 1698864551605-fab9fed03af5, lake 1668757751861-ef0d6fbfe5c6

const serif = Bellefair({ subsets: ["latin"], weight: "400" });
const sans = Hanken_Grotesk({ subsets: ["latin"], weight: ["300", "400", "500"] });

export const metadata = blockMetadata("pages", "hotel");

const theme = {
  "--page-frame": "#7e8569",
  "--page-bg": "#e6e2da",
  "--page-fg": "#1d2019",
  "--page-muted": "#565a4d",
  "--page-accent": "#33382a",
  "--page-accent-fg": "#f4f1ea",
  "--night": "#2f3427",
  "--night-deep": "#171a13",
  "--night-muted": "#c3c7b4",
  "--tint": "#d9dfb4",
  "--shade": "rgba(16, 18, 12, 0.42)",
  "--font-display": serif.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function HotelPage() {
  return (
    <StayProvider>
      <div className={s.root} style={theme} id="top">
        <div className={s.sheet}>
          <Nav />
          <main>
            <section className={s.hero}>
              {/* biome-ignore lint/performance/noImgElement: full-bleed local webp */}
              <img
                src="/pages/hotel/stair.webp"
                alt="A spiral marble stair with a copper rail curling into a dark lobby"
                width={2200}
                height={1358}
                fetchPriority="high"
              />
              <h1>Grand Tarne Hotel</h1>
              <Finder />
              <p>
                Forty-one rooms in a 1968 lake house on the north shore of Tarne. The architect
                wanted guests to hear the water before they saw it, so the lobby is kept dark.
              </p>
            </section>

            <section className={s.areas} id="house" aria-labelledby="hotel-house">
              <Thread
                box="0 0 1352 1000"
                d="M0 128C140 84 330 100 372 262C410 420 350 560 262 574C200 584 150 556 158 500C172 400 420 300 700 330C1000 362 1010 560 1130 640C1220 700 1300 706 1352 706"
              />
              <House />
            </section>

            <section className={s.rooms} id="rooms" aria-labelledby="hotel-rooms">
              <Thread
                box="0 0 1352 846"
                d="M1352 138C1250 120 1240 190 1226 260C1206 372 1150 470 1050 478C990 482 990 424 1050 418C1150 408 1190 500 1090 516C930 540 860 600 760 650C520 770 300 640 130 846"
              />
              <Rooms />
            </section>

            <section className={s.stay} id="stay" aria-labelledby="hotel-stay">
              <h2 id="hotel-stay">
                <span>PICK YOUR</span>
                <em>NIGHTS BY THE LAKE</em>
              </h2>
              <Desk />
            </section>

            <section className={s.shore} id="shore" aria-labelledby="hotel-shore">
              <h2 id="hotel-shore">
                <span>LAST BOAT</span>
                <em>NORTH SHORE</em>
              </h2>
              <div className={s.shorePhoto}>
                {/* biome-ignore lint/performance/noImgElement: full-bleed local webp */}
                <img
                  src="/pages/hotel/lake.webp"
                  alt="Fog lying on a dark lake below a wooded slope"
                  width={2000}
                  height={1053}
                  loading="lazy"
                />
                <p className={s.shoreGhost} aria-hidden>
                  <span>LAST BOAT</span>
                  <em>NORTH SHORE</em>
                </p>
                <p className={s.shoreText}>
                  Take the 14:10 train to Vassby and walk to the pier. Our boat meets it at 17:30
                  and brings you over in twenty minutes. By car, follow the shore road to number 14.
                </p>
              </div>
            </section>
          </main>

          <footer className={s.footer}>
            <a className={s.footName} href="#top">
              TARNE HOTEL
            </a>
            <div>
              <p>
                14 Shore Road <br />
                Vassby, North Tarne
              </p>
              <p>
                <a href="tel:+4755501968">+47 55 50 19 68</a>
                <a href="mailto:desk@tarne.example">desk@tarne.example</a>
              </p>
              <p>
                <a href="#rooms">Rooms</a>
                <a href="#stay">Your stay</a>
              </p>
            </div>
          </footer>
        </div>
      </div>
    </StayProvider>
  );
}
