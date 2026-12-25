import { Anton, Bricolage_Grotesque } from "next/font/google";
import { Bench } from "./bench";
import s from "./kinetic-dough.module.css";

const heavy = Anton({ subsets: ["latin"], weight: "400", variable: "--font-dough-display" });
const sans = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-dough-body" });

export default function KineticDoughPage() {
  return (
    <main className={`${s.root} ${heavy.variable} ${sans.variable}`}>
      <Bench>
        <header className={s.top}>
          <a href="#top" className={s.brand}>
            Second Rise
          </a>
          <nav aria-label="Main">
            <a href="#classes">Classes</a>
            <a href="#teachers">Teachers</a>
            <a href="#visit">Visit</a>
          </nav>
        </header>
        <h1>
          Hands <br className={s.small} />
          in <br className={s.wide} />
          the <br className={s.small} />
          flour
        </h1>
        <div className={s.foot}>
          <p>
            An evening school for real bread. Twelve benches, one long table, and dough you are
            allowed to touch.
          </p>
          <a href="#book" className={s.book}>
            Book a bench
          </a>
        </div>
      </Bench>
    </main>
  );
}
