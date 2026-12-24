import { Bricolage_Grotesque, Passion_One } from "next/font/google";
import { Campfire } from "./campfire";
import s from "./footer-fire.module.css";

const sans = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-fire" });
const poster = Passion_One({ subsets: ["latin"], weight: "900", variable: "--font-poster" });

export default function FooterFirePage() {
  return (
    <main className={`${s.root} ${sans.variable} ${poster.variable}`}>
      <Campfire />
    </main>
  );
}
