import type { Metadata } from "next";
import { Bebas_Neue, Chivo_Mono } from "next/font/google";
import s from "./fashion.module.css";
import { Skarv } from "./skarv";

export const metadata: Metadata = { title: "Skarv · Landing pages" };

const display = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-skarv-display",
});
const body = Chivo_Mono({ subsets: ["latin"], variable: "--font-skarv-body" });

/*
 * Photos: Wikimedia Commons, cut out, recoloured and regraded for this page.
 * vest, jacket, long, quilt, zip: "Anorak01" (public domain); vest and long coat are recut from the same jacket.
 * shell: "Windbreaker Jacket, Hood Outside" (public domain), label removed.
 * ridge: "Looking down the ridge towards Pic de l'Herpie from Pic Blanc, Oz, 2026" (CC0).
 */
export default function FashionPage() {
  return (
    <div className={`${s.root} ${display.variable} ${body.variable}`} data-cold="1">
      <Skarv />
    </div>
  );
}
