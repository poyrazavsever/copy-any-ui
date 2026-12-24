import { Alegreya_Sans, Grenze } from "next/font/google";
import s from "./game-market.module.css";
import { Stall } from "./stall";

const display = Grenze({
  weight: ["500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-market",
});
const body = Alegreya_Sans({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-market-text",
});

export default function GameMarketPage() {
  return (
    <main className={`${s.root} ${display.variable} ${body.variable}`}>
      <Stall />
    </main>
  );
}
