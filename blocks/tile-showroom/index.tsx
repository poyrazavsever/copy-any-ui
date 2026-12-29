import { Albert_Sans, Lexend_Peta } from "next/font/google";
import type { CSSProperties } from "react";
import { Clearance } from "./clearance";
import { Delivery } from "./delivery";
import { Feel } from "./feel";
import { FloorProvider } from "./floor-context";
import { Hero } from "./hero";
import { Samples } from "./samples";
import s from "./tile-showroom.module.css";

const display = Lexend_Peta({ subsets: ["latin"], weight: ["400", "600"] });
const body = Albert_Sans({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#0d3039",
  "--sec-muted": "#4a656c",
  "--sec-accent": "#11606b",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-deep": "#0c414d",
  "--sec-pink": "#f3c4cd",
  "--sec-pink-deep": "#eba3b4",
  "--sec-green": "#43755a",
  "--sec-pale": "#dbe8e7",
  "--sec-line": "#c9d6d7",
  "--sec-control": "#6f898f",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const FITTERS = [
  {
    name: "Yusra Haddad",
    work: "Bathrooms and wet rooms, tanking included",
    where: "Skelderwick and the coast",
    free: "Free from mid February",
    phone: "01632 960611",
    tel: "+441632960611",
  },
  {
    name: "Callum Strachan",
    work: "Herringbone, borders, anything that needs patience",
    where: "Up to 30 miles",
    free: "Free from March",
    phone: "01632 960624",
    tel: "+441632960624",
  },
  {
    name: "Bao and Linh Tran",
    work: "Kitchens and halls, old floors taken up first",
    where: "Skelderwick, Saturdays too",
    free: "Two weeks' notice",
    phone: "01632 960638",
    tel: "+441632960638",
  },
  {
    name: "Leocadia Ferro",
    work: "Small jobs, repairs and regrouting",
    where: "Skelderwick only",
    free: "Usually this week",
    phone: "01632 960645",
    tel: "+441632960645",
  },
];

const DAYS = [
  { day: "Monday", hours: "8 to 5", tone: "petrol" },
  { day: "Tuesday", hours: "8 to 5", tone: "pale" },
  { day: "Wednesday", hours: "8 to 5", tone: "petrol" },
  { day: "Thursday", hours: "8 to 7", tone: "green" },
  { day: "Friday", hours: "8 to 5", tone: "petrol" },
  { day: "Saturday", hours: "9 to 4", tone: "pink" },
  { day: "Sunday", hours: "Closed", tone: "blank" },
];

export default function TileShowroomPage() {
  return (
    <FloorProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Halfbond
          </a>
          <nav aria-label="Main">
            <a href="#feel">Matt, glossy, rough</a>
            <a href="#samples">Free samples</a>
            <a href="#clearance">Last boxes</a>
            <a href="#fitters">Fitters</a>
          </nav>
          <a className={s.visitLink} href="#visit">
            9 Weir Lane, Mon to Sat
          </a>
        </header>

        <main>
          <Hero />
          <Feel />
          <Samples />
          <Clearance />
          <Delivery />

          <section className={s.fitters} id="fitters" aria-labelledby="fitters-title">
            <div>
              <h2 id="fitters-title">Fitters we know</h2>
              <p>
                We have seen their floors and sold them the tiles. They work for themselves, quote
                for themselves, and we take no cut.
              </p>
            </div>
            <ul>
              {FITTERS.map((f) => (
                <li key={f.name}>
                  <h3>{f.name}</h3>
                  <p>{f.work}</p>
                  <p className={s.where}>
                    {f.where}
                    <br />
                    {f.free}
                  </p>
                  <a href={`tel:${f.tel}`} aria-label={`Ring ${f.name}, ${f.phone}`}>
                    {f.phone}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section className={s.visit} id="visit" aria-labelledby="visit-title">
            <div className={s.visitText}>
              <h2 id="visit-title">Come and stand on them</h2>
              <p>
                All ten are laid on the shop floor, wet corner included. Bring your measurements and
                a photo of the room. You can park in the yard.
              </p>
            </div>
            <ul className={s.days}>
              {DAYS.map((d) => (
                <li key={d.day} data-tone={d.tone}>
                  <b>{d.day}</b>
                  <span>{d.hours}</span>
                </li>
              ))}
            </ul>
          </section>
        </main>

        <footer className={s.footer}>
          <p className={s.brand}>Halfbond</p>
          <p>9 Weir Lane, Skelderwick</p>
          <p>
            <a href="tel:+441632960587">01632 960587</a>
          </p>
          <p>
            <a href="mailto:shop@halfbond.example">shop@halfbond.example</a>
          </p>
        </footer>
      </div>
    </FloorProvider>
  );
}
