import { Atkinson_Hyperlegible, Grandstander } from "next/font/google";
import type { CSSProperties } from "react";
import { FirstShoes } from "./first-shoes";
import { Fit } from "./fit";
import s from "./kids-shoes.module.css";
import { Measure } from "./measure";
import { HoldLink, OnHold } from "./on-hold";
import { SecondLife } from "./second-life";
import { Shelf } from "./shelf";
import { ShoeDefs } from "./shoe-art";
import { SizeTable } from "./size-table";
import { ShopProvider } from "./state";

const display = Grandstander({ subsets: ["latin"], weight: ["700", "800"] });
const body = Atkinson_Hyperlegible({ subsets: ["latin"], weight: ["400", "700"] });

const theme = {
  "--sec-bg": "#5fc04d",
  "--sec-fg": "#0d2f1b",
  "--sec-muted": "#456150",
  "--sec-accent": "#d5341b",
  "--sec-accent-fg": "#ffffff",
  "--sec-white": "#ffffff",
  "--sec-sky": "#b9e2fb",
  "--sec-room": "#56b7f0",
  "--sec-line": "#cfdcd3",
  "--sec-skin": "#b87850",
  "--sec-nail": "#dca985",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function KidsShoesPage() {
  return (
    <ShopProvider>
      <div className={s.root} style={theme} id="top">
        <ShoeDefs />
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Hopscuff
          </a>
          <nav aria-label="Main">
            <a href="#shoes">Shoes</a>
            <a href="#fit">Fit</a>
            <a href="#repair">Repairs</a>
            <a href="#first">First shoes</a>
          </nav>
          <HoldLink />
        </header>

        <main>
          <Measure />
          <SizeTable />
          <Shelf />
          <Fit />
          <SecondLife />
          <FirstShoes />

          <section className={s.last} id="visit" aria-labelledby="visit-title">
            <div className={s.visit}>
              <h2 id="visit-title">Come and hop in them</h2>
              <address>
                Hopscuff, 8 Plum Street, Larkholt
                <br />
                <a href="tel:+441632960731">01632 960731</a>
                <br />
                <a href="mailto:feet@hopscuff.example">feet@hopscuff.example</a>
              </address>
              <dl>
                <div>
                  <dt>Tuesday to Friday</dt>
                  <dd>9:30 to 17:30</dd>
                </div>
                <div>
                  <dt>Saturday</dt>
                  <dd>9:30 to 16:00</dd>
                </div>
                <div>
                  <dt>Sunday and Monday</dt>
                  <dd>Closed</dd>
                </div>
              </dl>
              <h3>Your pairs on hold</h3>
              <OnHold />
            </div>
            <div className={s.returns}>
              <h2>If they come back</h2>
              <dl>
                <div>
                  <dt>Tried on the carpet</dt>
                  <dd>Bring them within 30 days with the receipt. You get all your money back.</dd>
                </div>
                <div>
                  <dt>Outgrown within six weeks</dt>
                  <dd>Then we measured badly. The next size up is half price.</dd>
                </div>
                <div>
                  <dt>Something broke</dt>
                  <dd>
                    Show us. We mend, replace or refund faulty shoes, and your legal rights stay as
                    they are.
                  </dd>
                </div>
              </dl>
            </div>
          </section>
        </main>
      </div>
    </ShopProvider>
  );
}
