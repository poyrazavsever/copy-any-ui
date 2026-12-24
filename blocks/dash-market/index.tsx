import { Albert_Sans } from "next/font/google";
import s from "./dash-market.module.css";
import { Market } from "./market";

const sans = Albert_Sans({ subsets: ["latin"], variable: "--font-market" });

export default function DashMarketPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Market />
    </main>
  );
}
