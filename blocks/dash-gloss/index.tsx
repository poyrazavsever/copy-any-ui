import { Geist } from "next/font/google";
import s from "./dash-gloss.module.css";
import { Desk } from "./desk";

const sans = Geist({ subsets: ["latin"], variable: "--font-gloss" });

export default function DashGlossPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Desk />
    </main>
  );
}
