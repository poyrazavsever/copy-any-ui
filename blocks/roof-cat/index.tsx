import { Caprasimo, Instrument_Sans } from "next/font/google";
import { RoofCat } from "./roof-cat";
import s from "./roof-cat.module.css";

// A title as round as the cat, and a plain sans for the few words around it.
const display = Caprasimo({ subsets: ["latin"], weight: "400", variable: "--font-roof-display" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-roof-body" });

export default function RoofCatPage() {
  return (
    <main className={`${s.root} ${display.variable} ${body.variable}`}>
      <RoofCat />
    </main>
  );
}
