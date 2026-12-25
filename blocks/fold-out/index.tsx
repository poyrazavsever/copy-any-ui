import { Handjet, Spline_Sans_Mono } from "next/font/google";
import s from "./fold-out.module.css";
import { Leaflet } from "./leaflet";

const display = Handjet({ subsets: ["latin"], variable: "--font-fold-display" });
const mono = Spline_Sans_Mono({ subsets: ["latin"], variable: "--font-fold-mono" });

export default function FoldOutPage() {
  return (
    <main className={`${s.root} ${display.variable} ${mono.variable}`}>
      <Leaflet />
    </main>
  );
}
