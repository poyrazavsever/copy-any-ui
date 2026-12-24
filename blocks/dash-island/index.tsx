import { Outfit } from "next/font/google";
import s from "./dash-island.module.css";
import { Planner } from "./planner";

const sans = Outfit({ subsets: ["latin"], variable: "--font-island" });

export default function DashIslandPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Planner />
    </main>
  );
}
