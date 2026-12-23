import { Bricolage_Grotesque, Hanken_Grotesk } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Festival } from "./festival";
import s from "./festival.module.css";

// The speaker, headphones and tent are our own renders, lit once for day and once for night.

export const metadata = blockMetadata("pages", "festival");

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-understory-display",
});
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-understory-body" });

export default function FestivalPage() {
  return (
    <div className={`${s.page} ${display.variable} ${body.variable}`}>
      <Festival />
    </div>
  );
}
