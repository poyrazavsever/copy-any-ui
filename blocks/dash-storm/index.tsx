import { Instrument_Sans } from "next/font/google";
import s from "./dash-storm.module.css";
import { Storm } from "./storm";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-storm" });

export default function DashStormPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Storm />
    </main>
  );
}
