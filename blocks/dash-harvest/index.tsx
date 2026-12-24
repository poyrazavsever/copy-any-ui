import { Manrope } from "next/font/google";
import s from "./dash-harvest.module.css";
import { Estate } from "./estate";

const sans = Manrope({ subsets: ["latin"], variable: "--font-harvest" });

export default function DashHarvestPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Estate />
    </main>
  );
}
