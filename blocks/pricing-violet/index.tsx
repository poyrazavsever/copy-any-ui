import { Host_Grotesk } from "next/font/google";
import { Plans } from "./plans";
import s from "./pricing-violet.module.css";

const grotesk = Host_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-violet",
});

export default function PricingVioletPage() {
  return (
    <div className={`${s.root} ${grotesk.variable}`}>
      <header className={s.top}>
        <a href="#top" className={s.brand}>
          Handcut
        </a>
        <nav aria-label="Main">
          <a href="#compare">Compare</a>
          <a href="#questions">Questions</a>
          <a href="#start">Start</a>
        </nav>
      </header>
      <Plans />
      <footer className={s.end}>
        <p>Handcut, an editing room in Ghent</p>
        <a href="mailto:hello@handcut.example">hello@handcut.example</a>
      </footer>
    </div>
  );
}
