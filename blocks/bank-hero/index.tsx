import { Zalando_Sans, Zalando_Sans_SemiExpanded } from "next/font/google";
import styles from "./bank-hero.module.css";
import { Hero } from "./hero";
import { SiteHeader } from "./site-header";

const display = Zalando_Sans_SemiExpanded({
  subsets: ["latin"],
  variable: "--sec-font-display",
});
const body = Zalando_Sans({ subsets: ["latin"], variable: "--sec-font-body" });

export default function BankHeroPage() {
  return (
    <div className={`${display.variable} ${body.variable} ${styles.root}`}>
      <SiteHeader />
      <Hero />
    </div>
  );
}
