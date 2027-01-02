import { Mona_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Compare } from "./compare";
import s from "./old-and-new.module.css";

const sans = Mona_Sans({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#0a2f35",
  "--sec-muted": "#4a666a",
  "--sec-accent": "#07555c",
  "--sec-accent-fg": "#ffffff",
  "--sec-lost": "#ff8b2b",
  "--sec-day": "#edf3f3",
  "--sec-line": "#cbd9da",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function OldAndNewPage() {
  return (
    <section className={s.root} style={theme} aria-labelledby="old-and-new-title">
      <div className={s.compare}>
        <header className={s.head}>
          <h2 id="old-and-new-title">Same café, same week. One of them ends early.</h2>
        </header>
        <Compare />
      </div>

      <div className={s.honest}>
        <h3>Where we are no help</h3>
        <ul>
          <li>With fewer than eight people, a sheet of paper on the fridge is cheaper than us.</li>
          <li>
            When the baker rings in sick at five, you still make the calls. We only show who is
            free.
          </li>
          <li>We work out the pay, but we do not give tax advice. Keep your accountant.</li>
        </ul>
        <p>The two weeks are a worked example of a manager’s office time. Yours will differ.</p>
      </div>
    </section>
  );
}
