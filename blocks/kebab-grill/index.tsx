import { Flame } from "lucide-react";
import { Barlow, Barlow_Condensed } from "next/font/google";
import type { CSSProperties } from "react";
import { type Dish, GROUPS, type Heat, PHONE, PHONE_LINK, pounds, SKEWERS } from "./food";
import s from "./kebab-grill.module.css";
import { Mangal } from "./mangal";
import { Free, PlateBuilder, PlateProvider } from "./plate";
import { Hours, OpenLine, Table } from "./visit";

const display = Barlow_Condensed({ subsets: ["latin", "latin-ext"], weight: ["600", "800"] });
const body = Barlow({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#190f0b",
  "--sec-fg": "#f6e6c8",
  "--sec-muted": "#c2a88a",
  "--sec-accent": "#ff6b1f",
  "--sec-accent-fg": "#210f07",
  "--sec-line": "#4a3226",
  "--sec-raised": "#2a1a13",
  "--sec-bread": "#f3dfb8",
  "--sec-bread-fg": "#2b150b",
  "--sec-bread-muted": "#6b4428",
  "--sec-bread-line": "#cfae7c",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

function Heats({ heat }: { heat: Heat }) {
  if (!heat) return <span className={s.heat} />;
  return (
    <span className={s.heat} role="img" aria-label={`Chilli ${heat} of 3`}>
      {[1, 2, 3].slice(0, heat).map((n) => (
        <Flame key={n} size={17} fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
      ))}
    </span>
  );
}

function Group({ title, dishes, lead }: { title: string; dishes: Dish[]; lead?: boolean }) {
  return (
    <div className={lead ? s.leadGroup : s.group}>
      <h3>{title}</h3>
      <ul>
        {dishes.map((d) => (
          <li key={d.name}>
            <span className={s.dish}>
              {d.name}
              {d.note ? <small>{d.note}</small> : null}
            </span>
            <span className={s.grams}>{d.grams}</span>
            <Heats heat={d.heat} />
            <span className={s.price}>{pounds(d.pence)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function KebabGrillPage() {
  return (
    <PlateProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Uzun Mangal
          </a>
          <nav aria-label="Page">
            <a href="#plate">Mixed plate</a>
            <a href="#menu">Menu</a>
            <a href="#hours">Hours</a>
          </nav>
          <OpenLine />
          <a className={s.button} href="#table">
            Book a table
          </a>
        </header>

        <main>
          <section className={s.hero} aria-labelledby="hero-title">
            <h1 id="hero-title">
              <span>Straight</span> <span>from the</span> <span>coals</span>
            </h1>
            <Mangal />
            <p className={s.heroLinks}>
              <a className={s.button} href="#plate">
                Build a plate for two
              </a>
              <a className={s.textLink} href="#menu">
                See the whole menu
              </a>
            </p>
          </section>

          <PlateBuilder />
          <Free />

          <section className={s.menu} id="menu" aria-labelledby="menu-title">
            <h2 id="menu-title">The whole menu</h2>
            <p className={s.key}>
              Weights are before cooking. Flames mean chilli, from one to three.
            </p>
            <div>
              <Group
                lead
                title="On the skewer"
                dishes={SKEWERS.map((k) => ({ ...k, grams: `${k.grams} g` }))}
              />

              <p className={s.care}>
                Allergies? Tell us before you order. We cook with wheat, milk, sesame and nuts, and
                everything shares one fire, the vegetables too.
              </p>
            </div>
            <div className={s.rest}>
              {GROUPS.map((g) => (
                <Group key={g.title} {...g} />
              ))}
            </div>
          </section>

          <Hours />
          <Table />
        </main>

        <footer className={s.footer}>
          <div>
            <p className={s.footBrand}>Uzun Mangal</p>
            <p>Uzun is Turkish for long. Ours is four metres, end to end.</p>
            <p>
              <a href={PHONE_LINK}>{PHONE}</a>
              <a href="mailto:hello@uzunmangal.example">hello@uzunmangal.example</a>
            </p>
          </div>
        </footer>
      </div>
    </PlateProvider>
  );
}
