import { Archivo, Viaoda_Libre } from "next/font/google";
import s from "./contact-ball.module.css";
import { Letter } from "./letter";

const serif = Viaoda_Libre({ subsets: ["latin"], weight: "400", variable: "--font-ball-display" });
const sans = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-ball-body" });

export default function ContactBallPage() {
  return (
    <main className={`${s.root} ${serif.variable} ${sans.variable}`}>
      <Letter />
    </main>
  );
}
