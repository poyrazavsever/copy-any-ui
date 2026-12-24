import { Geist } from "next/font/google";
import s from "./dash-payday.module.css";
import { Desk } from "./desk";

const sans = Geist({ subsets: ["latin"], variable: "--font-payday" });

export default function DashPaydayPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Desk />
    </main>
  );
}
