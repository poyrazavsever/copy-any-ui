import { Albert_Sans, Gilda_Display } from "next/font/google";
import s from "./product-glasses.module.css";
import { Shop } from "./shop";
import { Materials } from "./things";

const serif = Gilda_Display({ subsets: ["latin"], weight: "400", variable: "--font-halm" });
const sans = Albert_Sans({ subsets: ["latin"], variable: "--font-halm-text" });

export default function ProductGlassesPage() {
  return (
    <main className={`${s.root} ${serif.variable} ${sans.variable}`}>
      <Materials />
      <Shop />
    </main>
  );
}
