import { Schibsted_Grotesk } from "next/font/google";
import s from "./dash-house-plan.module.css";
import { Desk } from "./desk";

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-plan" });

export default function DashHousePlanPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Desk />
    </main>
  );
}
