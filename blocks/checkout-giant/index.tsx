import { DM_Mono, Gilda_Display, Jost } from "next/font/google";
import { Checkout } from "./checkout";
import s from "./checkout-giant.module.css";

const serif = Gilda_Display({ subsets: ["latin"], weight: "400", variable: "--font-giant" });
const sans = Jost({ subsets: ["latin"], variable: "--font-giant-body" });
const mono = DM_Mono({ subsets: ["latin"], weight: "400", variable: "--font-giant-mono" });

export default function CheckoutGiantPage() {
  return (
    <main className={`${s.root} ${serif.variable} ${sans.variable} ${mono.variable}`}>
      <header className={s.nav}>
        <nav aria-label="Main">
          <a href="#shop">Shop</a>
          <a href="#journal">Journal</a>
        </nav>
        <a href="#top" className={s.brand}>
          Varde
        </a>
        <a href="#bag">Back to bag</a>
      </header>
      <h1 className={s.title}>
        <span>Check</span>
        <span>out</span>
      </h1>
      <Checkout />
    </main>
  );
}
